import { command } from '@/server/orders-store'
import { menuKinds, type MenuKind, type MenuSet } from '@/lib/menus-types'

const hashKey = 'menu_sets'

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

function menu(value: unknown, id: string): MenuSet | null {
  if (!value || typeof value !== 'object') return null
  const item = value as Record<string, unknown>
  const kind = menuKinds.some(entry => entry.id === item.kind) ? (item.kind as MenuKind) : null
  const name = line(item.name, 90)
  if (!kind || !name) return null
  return { id, kind, name, tags: list(item.tags, 12, 40), dishes: list(item.dishes, 120, 120), extra: text(item.extra, 3000), note: text(item.note, 3000), at: Number(item.at) || Date.now() }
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
  await command(['HSET', hashKey, id, JSON.stringify(clean)])
  return clean
}

export async function deleteMenu(id: unknown): Promise<boolean> {
  if (typeof id !== 'string' || !/^[a-z0-9]{4,20}$/.test(id)) return false
  await command(['HDEL', hashKey, id])
  return true
}
