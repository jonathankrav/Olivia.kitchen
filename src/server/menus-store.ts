import { command } from '@/server/orders-store'
import { translateFromRussian } from '@/server/translate'
import { sections } from '@/lib/content'
import { kashrutLevels, kashrutTypes, menuKinds, type MenuKashrut, type MenuKind, type MenuPrice, type MenuSet, type PublicVariant, type Translation, presetTags } from '@/lib/menus-types'

const hashKey = 'menu_sets'
const trKey = 'menu_tr'
const builtInDishes = new Set(sections.ru.menu.categories.flatMap(category => [...category.items]))
const presets = new Set<string>(presetTags)

export async function listTranslations(): Promise<Record<string, Translation>> {
  const raw = (await command(['HGETALL', trKey])) as string[] | null
  const result: Record<string, Translation> = {}
  if (!Array.isArray(raw)) return result
  for (let index = 0; index + 1 < raw.length; index += 2) {
    try {
      const item = JSON.parse(raw[index + 1]) as Record<string, unknown>
      result[raw[index]] = { en: line(item.en, 90), he: line(item.he, 90), auto: item.auto === true }
    } catch {}
  }
  return result
}

export async function saveTranslation(ru: unknown, value: unknown): Promise<Translation | null> {
  const key = line(ru, 120)
  const item = value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  if (!key) return null
  const clean: Translation = { en: line(item.en, 90), he: line(item.he, 90), auto: false }
  await command(['HSET', trKey, key, JSON.stringify(clean)])
  return clean
}

async function ensureTranslations(menuSet: MenuSet) {
  const terms = [...menuSet.dishes.filter(dish => !builtInDishes.has(dish)), ...menuSet.tags.filter(tag => !presets.has(tag))]
  if (terms.length === 0) return
  const known = await listTranslations()
  const missing = terms.filter((term, index) => terms.indexOf(term) === index && (!known[term] || (known[term].auto && (!known[term].en || !known[term].he)))).slice(0, 40)
  await Promise.all(missing.map(async term => {
    const en = await translateFromRussian(term, 'en')
    const he = await translateFromRussian(term, 'he')
    if (en || he) await command(['HSET', trKey, term, JSON.stringify({ en, he, auto: true })])
  }))
}

function line(value: unknown, limit: number) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, limit) : ''
}

function text(value: unknown, limit: number) {
  return typeof value === 'string' ? value.replace(/\r/g, '').trim().slice(0, limit) : ''
}

function list(value: unknown, count: number, limit: number) {
  const seen = new Set<string>()
  const result: string[] = []
  for (const entry of Array.isArray(value) ? value : []) {
    const clean = line(entry, limit)
    if (clean && !seen.has(clean.toLowerCase())) {
      seen.add(clean.toLowerCase())
      result.push(clean)
    }
    if (result.length >= count) break
  }
  return result
}

function num(value: unknown) {
  const raw = typeof value === 'number' ? String(value) : typeof value === 'string' ? value.trim().replace(',', '.') : ''
  return /^\d{1,7}(\.\d{1,2})?$/.test(raw) ? raw : ''
}

function prices(value: unknown): MenuPrice[] {
  const result: MenuPrice[] = []
  for (const entry of Array.isArray(value) ? value : []) {
    if (!entry || typeof entry !== 'object') continue
    const item = entry as Record<string, unknown>
    const price = num(item.price)
    if (!price) continue
    result.push({ from: num(item.from), to: num(item.to), price, per: item.per === 'total' ? 'total' : 'person' })
    if (result.length >= 20) break
  }
  return result
}

function kashrutList(value: unknown): MenuKashrut[] {
  const source = Array.isArray(value) ? value : value && typeof value === 'object' ? [value] : []
  const result: MenuKashrut[] = []
  for (const entry of source) {
    const item = entry && typeof entry === 'object' ? (entry as Record<string, unknown>) : {}
    const type = kashrutTypes.find(candidate => candidate.id === item.type)?.id
    if (!type || result.some(existing => existing.type === type)) continue
    const given = Array.isArray(item.levels) ? item.levels : [item.level]
    const levels = type !== 'nonkosher' ? kashrutLevels.filter(candidate => given.includes(candidate.id)).map(candidate => candidate.id) : []
    result.push({ type, levels })
  }
  return result
}

function menu(value: unknown, id: string): MenuSet | null {
  if (!value || typeof value !== 'object') return null
  const item = value as Record<string, unknown>
  const kind = menuKinds.some(entry => entry.id === item.kind) ? (item.kind as MenuKind) : null
  const name = line(item.name, 90)
  if (!kind || !name) return null
  return { id, kind, name, nameEn: line(item.nameEn, 90), nameHe: line(item.nameHe, 90), autoEn: item.autoEn === true, autoHe: item.autoHe === true, published: item.published === true, tags: list(item.tags, 12, 40), kashrut: kashrutList(item.kashrut), dishes: list(item.dishes, 120, 120), extra: text(item.extra, 3000), prices: prices(item.prices), note: text(item.note, 3000), at: Number(item.at) || Date.now() }
}

export async function listMenus(): Promise<MenuSet[]> {
  const raw = (await command(['HGETALL', hashKey])) as string[] | null
  const result: MenuSet[] = []
  if (!Array.isArray(raw)) return result
  for (let index = 0; index + 1 < raw.length; index += 2) {
    try {
      const parsed = menu(JSON.parse(raw[index + 1]), raw[index])
      if (parsed) result.push(parsed)
    } catch {}
  }
  return result.sort((a, b) => a.at - b.at)
}

export async function saveMenu(value: unknown): Promise<MenuSet | null> {
  const input = value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  const given = typeof input.id === 'string' && /^[a-z0-9]{4,20}$/.test(input.id) ? input.id : ''
  const id = given || Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
  const clean = menu({ ...input, at: Date.now() }, id)
  if (!clean) return null
  let prev: MenuSet | null = null
  if (given) {
    try {
      const raw = (await command(['HGET', hashKey, given])) as string | null
      prev = raw ? menu(JSON.parse(raw), given) : null
    } catch {}
  }
  const renamed = !prev || prev.name !== clean.name
  const fields = [['nameEn', 'autoEn', 'en'], ['nameHe', 'autoHe', 'he']] as const
  for (const [nameKey, autoKey, language] of fields) {
    const typed = clean[nameKey]
    const edited = prev !== null && typed !== '' && typed !== prev[nameKey]
    const created = prev === null && typed !== ''
    if (edited || created) {
      clean[autoKey] = false
    } else if (typed === '' || (prev?.[autoKey] === true && renamed)) {
      const translated = await translateFromRussian(clean.name, language)
      clean[nameKey] = translated
      clean[autoKey] = translated !== ''
    } else {
      clean[autoKey] = prev?.[autoKey] === true
    }
  }
  await command(['HSET', hashKey, id, JSON.stringify(clean)])
  await ensureTranslations({ ...clean, dishes: allOwn(clean) }).catch(() => {})
  return clean
}

function allOwn(menuSet: MenuSet) {
  const own = menuSet.extra.split('\n').map(entry => entry.replace(/\s+/g, ' ').trim()).filter(Boolean)
  return [...menuSet.dishes, ...own.filter(entry => !menuSet.dishes.includes(entry))]
}

export async function deleteMenu(id: unknown): Promise<boolean> {
  if (typeof id !== 'string' || !/^[a-z0-9]{4,20}$/.test(id)) return false
  await command(['HDEL', hashKey, id])
  return true
}

export async function listPublicVariants(): Promise<PublicVariant[]> {
  return (await listMenus())
    .filter(menu => menu.published)
    .map(menu => {
      const own = menu.extra.split('\n').map(entry => entry.replace(/\s+/g, ' ').trim()).filter(Boolean)
      const unit = menu.prices.filter(price => price.per === 'person').map(price => Number(price.price)).filter(Number.isFinite)
      return {
        id: menu.id,
        kind: menu.kind,
        name: { ru: menu.name, en: menu.nameEn || menu.name, he: menu.nameHe || menu.name },
        tags: menu.tags,
        kashrut: menu.kashrut,
        dishes: [...menu.dishes, ...own.filter(entry => !menu.dishes.includes(entry))],
        fromPrice: unit.length > 0 ? Math.min(...unit) : null,
      }
    })
}
