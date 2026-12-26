import { randomUUID } from 'node:crypto'
import { boomSeed } from '@/server/seed/boris-boom'
import { applyShopEdits, toReceipts, type ItemEdit, type ShopEdits } from '@/lib/shop-edits'
import { orderStatuses, type Boom, type Order, type OrderPatch, type OrderStatus, type Shopping } from '@/lib/orders-types'

const hashKey = 'orders'
const personalKey = 'personal_lists'
const personalPrefix = 'list-'
const statusValues = orderStatuses.map(item => item.value)
const recent: number[] = []

function endpoint() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  return url && token ? { url, token } : null
}

export function storeConfigured() {
  return endpoint() !== null
}

export async function command(args: string[]): Promise<unknown> {
  const target = endpoint()
  if (!target) throw new Error('Storage is not configured')
  const response = await fetch(target.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${target.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  })
  const body = (await response.json()) as { result?: unknown; error?: string }
  if (!response.ok || body.error) throw new Error(body.error ?? 'Storage request failed')
  return body.result
}

function hashOf(id: string) {
  return id.startsWith(personalPrefix) ? personalKey : hashKey
}

function text(value: unknown, limit: number) {
  return typeof value === 'string' ? value.replace(/\r\n/g, '\n').trim().slice(0, limit) : ''
}

function oneLine(value: unknown, limit: number) {
  return text(value, limit).replace(/\s+/g, ' ')
}

function amount(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null
  const number = typeof value === 'number' ? value : Number(String(value).replace(',', '.').replace(/\s/g, ''))
  return Number.isFinite(number) && Math.abs(number) < 1e9 ? Math.round(number * 100) / 100 : null
}

function status(value: unknown): OrderStatus {
  return statusValues.includes(value as OrderStatus) ? (value as OrderStatus) : 'new'
}

const blank = { shopping: null as Shopping | null, confirmedGuests: null as string | null, menuApprovedAt: null as string | null, proposedMenu: [] as string[], finalMenu: null as string[] | null, dishware: null, other: null, otherNote: '', notes: '' }

function dishes(value: unknown): string[] {
  const list = Array.isArray(value) ? value : typeof value === 'string' ? value.split('\n') : []
  const seen = new Set<string>()
  for (const item of list) {
    const name = oneLine(item, 200)
    if (name) seen.add(name)
    if (seen.size >= 200) break
  }
  return [...seen]
}

function extraItems(value: unknown): NonNullable<Shopping['extra']> {
  const items: NonNullable<Shopping['extra']> = []
  for (const entry of Array.isArray(value) ? value.slice(0, 300) : []) {
    const item = (entry ?? {}) as Record<string, unknown>
    const id = oneLine(item.id, 60)
    const name = oneLine(item.name, 200)
    if (id && name && !items.some(known => known.id === id)) items.push({ id, name, qty: oneLine(item.qty, 40), price: priceText(item.price) })
  }
  return items
}

function itemNames(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object') return {}
  const pairs = Object.entries(value).slice(0, 400).map(([key, name]) => [oneLine(key, 200), oneLine(name, 200)])
  return Object.fromEntries(pairs.filter(([key, name]) => key && name))
}

function receiptMap(value: unknown): ShopEdits['receipts'] {
  if (!value || typeof value !== 'object') return {}
  const pairs = Object.entries(value).slice(0, 40).map(([key, list]) => [key, toReceipts(list).map(entry => ({ ...entry, sum: priceText(entry.sum) }))] as const)
  return Object.fromEntries(pairs.filter(([key]) => /^[\w-]{1,40}$/.test(key)))
}

function shopEdits(value: unknown): ShopEdits {
  const input = (value ?? {}) as Record<string, unknown>
  const items: ShopEdits['items'] = {}
  for (const [rawKey, entry] of Object.entries((input.items ?? {}) as Record<string, unknown>).slice(0, 700)) {
    const key = oneLine(rawKey, 200)
    if (!key || !entry || typeof entry !== 'object') continue
    const raw = entry as Record<string, unknown>
    const edit: ItemEdit = {}
    if (typeof raw.checked === 'boolean') edit.checked = raw.checked
    if (typeof raw.name === 'string' && oneLine(raw.name, 200)) edit.name = oneLine(raw.name, 200)
    if (typeof raw.qty === 'string') edit.qty = oneLine(raw.qty, 40)
    if (typeof raw.price === 'string') edit.price = priceText(raw.price)
    if (raw.removed === true) edit.removed = true
    items[key] = edit
  }
  const finish = input.finish && typeof input.finish === 'object' ? (input.finish as Record<string, unknown>) : null
  const costs: NonNullable<Shopping['posted']> = {}
  for (const field of ['cost', 'dishware'] as const) {
    const value = amount((finish?.costs as Record<string, unknown> | undefined)?.[field])
    if (value !== null && value >= 0) costs[field] = value
  }
  return {
    items,
    added: extraItems(input.added),
    receipts: receiptMap(input.receipts),
    ...(finish ? { finish: {
      finished: finish.finished === true,
      finishedAt: finish.finished === true ? oneLine(finish.finishedAt, 40) || new Date().toISOString() : null,
      estimate: amount(finish.estimate),
      actual: priceText(finish.actual),
      ...(finish.finished === true && Object.keys(costs).length > 0 ? { costs } : {}),
    } } : {}),
  }
}

function shopping(value: unknown, previous: Shopping | null): Shopping | null {
  if (!value || typeof value !== 'object') return null
  const item = value as Record<string, unknown>
  const checked = (Array.isArray(item.checked) ? item.checked : []).map(entry => oneLine(entry, 200)).filter(Boolean).slice(0, 400)
  const finished = item.finished === true
  return {
    checked: [...new Set(checked)],
    actual: oneLine(item.actual, 20).replace(/[^\d.,]/g, ''),
    finished,
    estimate: amount(item.estimate),
    finishedAt: finished ? (typeof item.finishedAt === 'string' && item.finishedAt ? item.finishedAt.slice(0, 40) : new Date().toISOString()) : null,
    extra: extraItems('extra' in item ? item.extra : previous?.extra).map(entry => ({ ...entry, price: entry.price || previous?.extra?.find(known => known.id === entry.id)?.price || '' })),
    qtys: previous?.qtys,
    prices: previous?.prices,
    receipts: previous?.receipts,
    posted: previous?.posted,
    names: itemNames('names' in item ? item.names : previous?.names),
  }
}

function priceText(value: unknown) {
  return oneLine(value, 20).replace(/[^\d.,]/g, '')
}

function boom(value: unknown): Boom | null {
  if (!value || typeof value !== 'object') return null
  const input = value as Record<string, unknown>
  const items: Boom['items'] = []
  for (const entry of Array.isArray(input.items) ? input.items.slice(0, 300) : []) {
    const item = (entry ?? {}) as Record<string, unknown>
    const id = oneLine(item.id, 60)
    const name = oneLine(item.name, 200)
    if (id && name && !items.some(known => known.id === id)) items.push({ id, name, qty: oneLine(item.qty, 40), price: priceText(item.price) })
  }
  const checked = Array.isArray(input.checked) ? input.checked : []
  const known = items.map(item => item.id).filter(id => checked.includes(id))
  if (!Array.isArray(input.receipts)) return { items, checked: known, total: priceText(input.total) }
  const receipts = input.receipts.slice(0, 30).map(priceText)
  const sum = receipts.reduce((total, entry) => total + (Number(entry.replace(',', '.')) || 0), 0)
  return { items, checked: known, receipts, total: sum > 0 ? String(Math.round(sum * 100) / 100) : '' }
}

const imageKey = 'order_menu_img'
const imagePattern = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/

export async function getMenuImage(id: unknown): Promise<string | null> {
  if (!endpoint() || typeof id !== 'string' || id.length > 80) return null
  const raw = await command(['HGET', imageKey, id])
  return typeof raw === 'string' ? raw : null
}

export async function setMenuImage(id: unknown, image: unknown): Promise<Order | null> {
  if (!endpoint() || typeof id !== 'string' || id.length > 80) return null
  const current = parse(await command(['HGET', hashOf(id), id]))
  if (!current) return null
  if (image === null) {
    await command(['HDEL', imageKey, id])
    return save({ ...current, menuImage: false })
  }
  if (typeof image !== 'string' || image.length > 1_800_000 || !imagePattern.test(image)) return null
  await command(['HSET', imageKey, id, image])
  return save({ ...current, menuImage: true })
}

const boomPhotoPattern = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/

function boomPhotoKey(id: unknown) {
  return endpoint() && typeof id === 'string' && /^[\w-]{1,80}$/.test(id) ? `order_boom_img:${id}` : null
}

function boomItemId(value: unknown) {
  return typeof value === 'string' && /^[\w-]{1,60}$/.test(value) ? value : null
}

export async function listBoomPhotos(id: unknown): Promise<string[]> {
  const key = boomPhotoKey(id)
  if (!key) return []
  const items = await command(['HKEYS', key])
  return Array.isArray(items) ? items.map(String) : []
}

export async function getBoomPhoto(id: unknown, item: unknown): Promise<string | null> {
  const key = boomPhotoKey(id)
  const field = boomItemId(item)
  if (!key || !field) return null
  const raw = await command(['HGET', key, field])
  return typeof raw === 'string' ? raw : null
}

export async function setBoomPhoto(id: unknown, item: unknown, image: unknown): Promise<boolean> {
  const key = boomPhotoKey(id)
  const field = boomItemId(item)
  if (!key || !field) return false
  if (image === null) {
    await command(['HDEL', key, field])
    return true
  }
  if (typeof image !== 'string' || image.length > 950_000 || !boomPhotoPattern.test(image)) return false
  if (!(await getOrder(id))) return false
  await command(['HSET', key, field, image])
  return true
}

export async function getOrder(id: unknown): Promise<Order | null> {
  if (!endpoint() || typeof id !== 'string' || id.length > 80) return null
  return parse(await command(['HGET', hashOf(id), id]))
}

function parse(raw: unknown): Order | null {
  if (typeof raw !== 'string') return null
  try {
    const order = { ...blank, ...(JSON.parse(raw) as Order) }
    order.proposedMenu = dishes(order.proposedMenu)
    const legacy = typeof order.finalMenu === 'string' && !(order.finalMenu as string).trim()
    order.finalMenu = order.finalMenu === null || order.finalMenu === undefined || legacy ? null : dishes(order.finalMenu)
    order.boom = order.boom ?? (order.personal ? null : boomSeed(order))
    return order
  } catch {
    return null
  }
}

export async function listOrders(): Promise<Order[]> {
  return listFrom(hashKey)
}

export async function listPersonal(): Promise<Order[]> {
  return listFrom(personalKey)
}

export async function createPersonal(name: unknown): Promise<Order | null> {
  if (!endpoint()) return null
  const today = new Date().toLocaleDateString('ru-RU', { timeZone: 'Asia/Jerusalem' })
  const list = build({ name: oneLine(name, 200) || `Закупка ${today}` }, 'manual')
  return save({ ...list, id: `${personalPrefix}${list.id}`, personal: true })
}

async function listFrom(key: string): Promise<Order[]> {
  if (!endpoint()) return []
  const flat = (await command(['HGETALL', key])) as string[] | null
  const orders: Order[] = []
  for (let index = 1; flat && index < flat.length; index += 2) {
    const order = parse(flat[index])
    if (order) orders.push(order)
  }
  return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

async function save(order: Order) {
  await command(['HSET', hashOf(order.id), order.id, JSON.stringify(order)])
  return order
}

function build(fields: Record<string, unknown>, source: Order['source']): Order {
  return {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    source,
    name: oneLine(fields.name, 200),
    phone: oneLine(fields.phone, 80),
    email: oneLine(fields.email, 200),
    date: oneLine(fields.date, 120),
    guests: oneLine(fields.guests, 60),
    cuisine: oneLine(fields.cuisine, 120),
    language: oneLine(fields.language, 40),
    message: text(fields.message, 3000),
    origin: oneLine(fields.origin, 200),
    status: 'new',
    cost: null,
    revenue: null,
    expectations: '',
    result: '',
    ...blank,
  }
}

export async function saveSiteOrder(input: unknown): Promise<boolean> {
  return (await saveSiteOrderId(input)) !== null
}

export async function saveSiteOrderId(input: unknown): Promise<string | null> {
  if (!endpoint() || typeof input !== 'object' || input === null) return null
  const fields = input as Record<string, unknown>
  if (oneLine(fields._honey, 20)) return null
  const order = build(fields, 'site')
  if (!order.name && !order.phone && !order.email && !order.message) return null
  const now = Date.now()
  while (recent.length > 0 && now - recent[0] > 60_000) recent.shift()
  if (recent.length >= 20) return null
  recent.push(now)
  await save(order)
  return order.id
}

export async function createManualOrder(input: unknown): Promise<Order | null> {
  if (!endpoint() || typeof input !== 'object' || input === null) return null
  const order = build(input as Record<string, unknown>, 'manual')
  if (!order.name && !order.phone && !order.message) return null
  return save(order)
}

export async function updateOrder(id: unknown, patch: unknown): Promise<Order | null> {
  if (!endpoint() || typeof id !== 'string' || id.length > 80 || typeof patch !== 'object' || patch === null) return null
  const current = parse(await command(['HGET', hashOf(id), id]))
  if (!current) return null
  const changes = patch as OrderPatch & Record<string, unknown>
  const next: Order = { ...current }
  if ('status' in changes) next.status = status(changes.status)
  if ('cost' in changes) next.cost = amount(changes.cost)
  if ('revenue' in changes) next.revenue = amount(changes.revenue)
  if ('expectations' in changes) next.expectations = text(changes.expectations, 8000)
  if ('result' in changes) next.result = text(changes.result, 8000)
  if ('confirmedGuests' in changes) next.confirmedGuests = oneLine(changes.confirmedGuests, 60) || null
  if ('menuApprovedAt' in changes) next.menuApprovedAt = changes.menuApprovedAt ? new Date().toISOString() : null
  if ('dishware' in changes) next.dishware = amount(changes.dishware)
  if ('other' in changes) next.other = amount(changes.other)
  if ('proposedMenu' in changes) next.proposedMenu = dishes(changes.proposedMenu)
  if ('finalMenu' in changes) next.finalMenu = changes.finalMenu === null ? null : dishes(changes.finalMenu)
  if ('shopping' in changes) next.shopping = shopping(changes.shopping, current.shopping)
  if ('boom' in changes) {
    next.boom = boom(changes.boom)
    if (next.boom && current.boom?.slips) next.boom.slips = current.boom.slips
  }
  if (next.boom && changes.boomMarks && typeof changes.boomMarks === 'object') {
    const marks = changes.boomMarks
    const before = next.boom.checked
    next.boom = { ...next.boom, checked: next.boom.items.map(item => item.id).filter(id => (typeof marks[id] === 'boolean' ? marks[id] : before.includes(id))) }
  }
  if (next.boom && changes.boomNames && typeof changes.boomNames === 'object') {
    const names = changes.boomNames
    next.boom = { ...next.boom, items: next.boom.items.map(item => ({ ...item, name: oneLine(names[item.id], 200) || item.name })) }
  }
  if (changes.shopEdits && typeof changes.shopEdits === 'object') Object.assign(next, applyShopEdits(next, shopEdits(changes.shopEdits)))
  if ('notes' in changes) next.notes = text(changes.notes, 8000)
  if ('otherNote' in changes) next.otherNote = text(changes.otherNote, 2000)
  for (const [key, limit] of [['name', 200], ['phone', 80], ['email', 200], ['date', 120], ['guests', 60], ['cuisine', 120]] as const) {
    if (key in changes) next[key] = oneLine(changes[key], limit)
  }
  if ('message' in changes) next.message = text(changes.message, 3000)
  return save(next)
}

export async function deleteOrder(id: unknown): Promise<boolean> {
  if (!endpoint() || typeof id !== 'string' || id.length > 80) return false
  await command(['HDEL', hashOf(id), id])
  await command(['DEL', `order_boom_img:${id}`]).catch(() => null)
  await command(['HDEL', imageKey, id]).catch(() => null)
  return true
}

export async function claimBackupSlot(): Promise<boolean> {
  return (await command(['SET', 'backup:last', new Date().toISOString(), 'NX', 'EX', '500000'])) === 'OK'
}

export async function importOrder(input: unknown): Promise<Order | null> {
  if (!endpoint() || typeof input !== 'object' || input === null) return null
  const fields = input as Record<string, unknown>
  const order = build(fields, 'manual')
  if (!order.name && !order.phone && !order.message) return null
  await save(order)
  if (fields.menuImageSeed === 'boris-menu') {
    const seed = await import('@/server/seed/boris-menu')
    await setMenuImage(order.id, seed.borisMenuImage)
  }
  return updateOrder(order.id, {
    status: fields.status,
    expectations: fields.expectations,
    proposedMenu: fields.proposedMenu,
    ...(Array.isArray(fields.finalMenu) ? { finalMenu: fields.finalMenu } : {}),
    ...(fields.menuApproved === true ? { menuApprovedAt: true } : {}),
    notes: fields.notes,
    revenue: fields.revenue,
    cost: fields.cost,
  })
}
