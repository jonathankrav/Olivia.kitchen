import { parseNumber } from '@/lib/dishes-types'
import type { Boom, Order, PostedCosts, Receipt, Shopping } from '@/lib/orders-types'

export type ItemEdit = { checked?: boolean; name?: string; qty?: string; price?: string; removed?: boolean }

export type ExtraItem = NonNullable<Shopping['extra']>[number]

export type FinishEdit = { finished: boolean; finishedAt: string | null; estimate: number | null; actual: string; costs?: PostedCosts }

export type ShopEdits = { items: Record<string, ItemEdit>; added: ExtraItem[]; receipts: Record<string, Receipt[]>; finish?: FinishEdit }

export const boomShop = 'boom'

export const emptyShopping: Shopping = { checked: [], actual: '', finished: false, estimate: null, finishedAt: null }

export function noEdits(): ShopEdits {
  return { items: {}, added: [], receipts: {} }
}

export function hasEdits(edits: ShopEdits) {
  return Object.keys(edits.items).length > 0 || edits.added.length > 0 || Object.keys(edits.receipts).length > 0 || edits.finish !== undefined
}

export function mergeEdits(first: ShopEdits, second: Partial<ShopEdits>): ShopEdits {
  const items = { ...first.items }
  for (const [key, edit] of Object.entries(second.items ?? {})) items[key] = { ...items[key], ...edit }
  return {
    items,
    added: [...first.added, ...(second.added ?? [])],
    receipts: { ...first.receipts, ...second.receipts },
    finish: second.finish ?? first.finish,
  }
}

export function receiptsSum(list: Receipt[]) {
  return Math.round(list.reduce((sum, entry) => sum + (parseNumber(entry.sum) ?? 0), 0) * 100) / 100
}

export function toReceipts(value: unknown): Receipt[] {
  const list: Receipt[] = []
  for (const [index, entry] of (Array.isArray(value) ? value.slice(0, 60) : []).entries()) {
    if (typeof entry === 'string') {
      if (entry) list.push({ id: `old-${index}`, date: '', no: index + 1, sum: entry })
      continue
    }
    const item = (entry ?? {}) as Record<string, unknown>
    const id = String(item.id ?? '')
    if (!/^[\w-]{1,60}$/.test(id) || list.some(known => known.id === id)) continue
    const no = Math.round(Number(item.no))
    list.push({ id, date: /^\d{4}-\d{2}-\d{2}$/.test(String(item.date)) ? String(item.date) : '', no: no >= 1 && no <= 999 ? no : 1, sum: typeof item.sum === 'string' ? item.sum : '' })
  }
  return list
}

export function nextReceiptNo(list: Receipt[]) {
  return list.reduce((top, entry) => Math.max(top, entry.no), 0) + 1
}

export function receiptName(shop: string, receipt: Pick<Receipt, 'date' | 'no'>) {
  return `${shop}_${receipt.date ? receipt.date.split('-').reverse().join('/') : 'без даты'}_${receipt.no}`
}

export function receiptsOf(order: Pick<Order, 'boom' | 'shopping'>, shop: string): Receipt[] {
  const boom = shop === boomShop ? order.boom : null
  if (!boom) return toReceipts(order.shopping?.receipts?.[shop])
  const sums = boom.receipts ?? (boom.total ? [boom.total] : [])
  return toReceipts(sums.map((sum, index) => (boom.slips?.[index] ? { ...boom.slips[index], sum } : sum)))
}

export function receiptCost(order: Pick<Order, 'boom' | 'shopping'>): number | null {
  const shops = new Set([...Object.keys(order.shopping?.receipts ?? {}), ...(order.boom ? [boomShop] : [])])
  const sum = Math.round([...shops].reduce((total, id) => total + receiptsSum(receiptsOf(order, id)), 0) * 100) / 100
  if (sum > 0) return sum
  const earlier = order.shopping?.finished ? parseNumber(order.shopping.actual) : null
  return earlier !== null && earlier > 0 ? earlier : null
}

export function splitQty(qty: string) {
  const match = /^(\d+(?:[.,]\d+)?)\s*([^\d\s.,–-].*)?$/.exec(qty.trim())
  return match ? { number: match[1], unit: (match[2] ?? '').trim() } : { number: qty.trim(), unit: '' }
}

export function joinQty(number: string, unit: string) {
  return number.trim() ? `${number.trim()} ${unit}`.trim() : ''
}

export function priced(qty: string) {
  const { number, unit } = splitQty(qty)
  const found = /\d+(?:[.,]\d+)?/.exec(number)
  const count = found ? parseNumber(found[0]) ?? 1 : 1
  const name = unit.toLowerCase().replace(/\.$/, '')
  if (['г', 'гр', 'грамм'].includes(name)) return { count: count / 1000, per: 'кг' }
  if (name === 'мл') return { count: count / 1000, per: 'л' }
  return { count, per: unit || 'шт' }
}

function withValue(map: Record<string, string> | undefined, key: string, value: string | undefined) {
  if (value === undefined) return map
  const next = { ...map }
  if (value) next[key] = value
  else delete next[key]
  return next
}

export function applyShopEdits<T extends Pick<Order, 'shopping' | 'boom' | 'cost' | 'dishware'>>(order: T, edits: ShopEdits): T {
  let shopping: Shopping = { ...emptyShopping, ...order.shopping }
  let boom: Boom | null = order.boom ?? null
  const extra = [...(shopping.extra ?? [])]
  for (const item of edits.added) if (!extra.some(known => known.id === item.id)) extra.push(item)
  shopping = { ...shopping, extra }

  for (const [key, edit] of Object.entries(edits.items)) {
    const fields = { ...(edit.name ? { name: edit.name } : {}), ...(edit.qty !== undefined ? { qty: edit.qty } : {}), ...(edit.price !== undefined ? { price: edit.price } : {}) }
    if (key.startsWith('boom:')) {
      if (!boom) continue
      const id = key.slice(5)
      const items = edit.removed ? boom.items.filter(item => item.id !== id) : boom.items.map(item => (item.id === id ? { ...item, ...fields } : item))
      const marked = edit.removed ? false : edit.checked ?? boom.checked.includes(id)
      boom = { ...boom, items, checked: items.map(item => item.id).filter(known => (known === id ? marked : boom?.checked.includes(known))) }
      continue
    }
    const marked = edit.removed ? false : edit.checked ?? shopping.checked.includes(key)
    const checked = marked ? [...new Set([...shopping.checked, key])] : shopping.checked.filter(known => known !== key)
    if (key.startsWith('extra:')) {
      const id = key.slice(6)
      const items = shopping.extra ?? []
      shopping = { ...shopping, checked, extra: edit.removed ? items.filter(item => item.id !== id) : items.map(item => (item.id === id ? { ...item, ...fields } : item)) }
      continue
    }
    shopping = {
      ...shopping,
      checked,
      names: withValue(shopping.names, key, edit.name),
      qtys: withValue(shopping.qtys, key, edit.qty),
      prices: withValue(shopping.prices, key, edit.price),
    }
  }

  for (const [shop, entries] of Object.entries(edits.receipts)) {
    const list = toReceipts(entries)
    if (shop === boomShop && boom) {
      const sum = receiptsSum(list)
      boom = { ...boom, receipts: list.map(entry => entry.sum), slips: list.map(({ id, date, no }) => ({ id, date, no })), total: sum > 0 ? String(sum) : '' }
    } else shopping = { ...shopping, receipts: { ...shopping.receipts, [shop]: list } }
  }

  if (!edits.finish) return { ...order, shopping, boom }
  const { costs, ...finish } = edits.finish
  return { ...order, ...costs, shopping: { ...shopping, ...finish, posted: { ...shopping.posted, ...costs } }, boom }
}
