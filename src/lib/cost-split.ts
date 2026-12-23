import type { CostSide } from '@/lib/shops-types'

export type SplitItem = { name: string; side: CostSide; cost: number | null }

export type SplitShop = { name: string; main: CostSide; receipts: number; bought: SplitItem[] }

export type CostSplit = {
  sums: Record<CostSide, number>
  parts: Record<CostSide, { shop: string; sum: number }[]>
  unpriced: { shop: string; main: CostSide; names: string[] }[]
  over: { shop: string; other: number; receipts: number }[]
}

const round = (value: number) => Math.round(value * 100) / 100

export function splitCosts(shops: SplitShop[]): CostSplit {
  const result: CostSplit = { sums: { cost: 0, dishware: 0 }, parts: { cost: [], dishware: [] }, unpriced: [], over: [] }
  for (const shop of shops) {
    if (shop.receipts <= 0) continue
    const second: CostSide = shop.main === 'cost' ? 'dishware' : 'cost'
    const others = shop.bought.filter(item => item.side === second)
    const other = round(others.reduce((sum, item) => sum + (item.cost ?? 0), 0))
    const names = others.filter(item => item.cost === null).map(item => item.name)
    if (names.length > 0) result.unpriced.push({ shop: shop.name, main: shop.main, names })
    if (other > shop.receipts) result.over.push({ shop: shop.name, other, receipts: round(shop.receipts) })
    const taken = Math.min(other, round(shop.receipts))
    for (const [side, sum] of [[shop.main, round(shop.receipts - taken)], [second, taken]] as const) {
      if (sum <= 0) continue
      result.sums[side] = round(result.sums[side] + sum)
      result.parts[side].push({ shop: shop.name, sum })
    }
  }
  return result
}
