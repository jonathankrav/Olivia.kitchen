import { parseNumber } from '@/lib/dishes-types'
import type { Boom, Order, Shopping } from '@/lib/orders-types'

export type ItemEdit = { checked?: boolean; name?: string; qty?: string; price?: string; removed?: boolean }

export type ExtraItem = NonNullable<Shopping['extra']>[number]

export type FinishEdit = { finished: boolean; finishedAt: string | null; estimate: number | null; actual: string }

export type ShopEdits = { items: Record<string, ItemEdit>; added: ExtraItem[]; receipts: Record<string, string[]>; finish?: FinishEdit }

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

export function receiptsSum(list: string[]) {
  return Math.round(list.reduce((sum, entry) => sum + (parseNumber(entry) ?? 0), 0) * 100) / 100
}

export function receiptsOf(order: Pick<Order, 'boom' | 'shopping'>, shop: string): string[] {
  if (shop === boomShop && order.boom) return order.boom.receipts ?? (order.boom.total ? [order.boom.total] : [])
  return order.shopping?.receipts?.[shop] ?? []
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

export function applyShopEdits<T extends Pick<Order, 'shopping' | 'boom'>>(order: T, edits: ShopEdits): T {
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

  for (const [shop, list] of Object.entries(edits.receipts)) {
    if (shop === boomShop && boom) {
      const sum = receiptsSum(list)
      boom = { ...boom, receipts: list, total: sum > 0 ? String(sum) : '' }
    } else shopping = { ...shopping, receipts: { ...shopping.receipts, [shop]: list } }
  }

  if (edits.finish) shopping = { ...shopping, ...edits.finish }
  return { ...order, shopping, boom }
}
