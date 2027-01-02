import { parseNumber } from '@/lib/dishes-types'
import type { Order } from '@/lib/orders-types'
import { priced } from '@/lib/shop-edits'
import { displayQty, type ShoppingLine } from '@/lib/shopping-calc'

export type PricedItem = { key: string; id: string; source: 'recipe' | 'extra' | 'boom'; name: string; note: string; qty: string; price: string; cost: number | null; guess: boolean }

function lineCost(qty: string, price: string | undefined) {
  const value = parseNumber(price ?? '')
  return value === null ? null : value * priced(qty).count
}

export function pricedItems(order: Pick<Order, 'shopping' | 'boom'>, lines: ShoppingLine[]): PricedItem[] {
  const saved = order.shopping
  return [
    ...lines.map(line => {
      const name = saved?.names?.[line.key] ?? line.name
      const planned = displayQty(line).replace(/(\d)\s(?=\d{3})/g, '$1')
      const qty = saved?.qtys?.[line.key] ?? planned
      const price = saved?.prices?.[line.key] ?? ''
      const cost = lineCost(qty, price)
      const share = priced(planned).count > 0 ? priced(qty).count / priced(planned).count : 1
      return { key: line.key, id: line.key, source: 'recipe' as const, name, note: line.dishes.join(', '), qty, price, cost: cost ?? (line.cost === null ? null : line.cost * share), guess: cost === null }
    }),
    ...(saved?.extra ?? []).map(item => ({ key: `extra:${item.id}`, id: item.id, source: 'extra' as const, name: item.name, note: 'добавлено вручную', qty: item.qty, price: item.price ?? '', cost: lineCost(item.qty, item.price), guess: false })),
    ...(order.boom?.items ?? []).map(item => ({ key: `boom:${item.id}`, id: item.id, source: 'boom' as const, name: item.name, note: 'из списка Boom', qty: item.qty, price: item.price ?? '', cost: lineCost(item.qty, item.price), guess: false })),
  ]
}

export function sumItems(items: Pick<PricedItem, 'cost'>[]) {
  return items.reduce((sum, item) => sum + (item.cost ?? 0), 0)
}
