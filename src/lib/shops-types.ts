export type ItemKind = 'food' | 'produce' | 'dishware'

export type Shop = { id: string; name: string }

export type CostSide = 'cost' | 'dishware'

export type ShopSettings = { shops: Shop[]; defaults: Record<ItemKind, string>; main: Record<string, CostSide> }

export type ItemTag = { kind: ItemKind; by: 'ai' | 'user'; store: string | null }

export const itemKinds: ItemKind[] = ['food', 'produce', 'dishware']

export const kindLabels: Record<ItemKind, string> = { food: 'Продукты', produce: 'Овощи и фрукты', dishware: 'Посуда' }

export const costLabels: Record<CostSide, string> = { cost: 'Себестоимость', dishware: 'Посуда' }

export function sideOf(kind: ItemKind): CostSide {
  return kind === 'dishware' ? 'dishware' : 'cost'
}

export function mainSide(shopId: string, main: Record<string, unknown> | undefined): CostSide {
  const value = main?.[shopId]
  if (value === 'cost' || value === 'dishware') return value
  return shopId === 'boom' || shopId === 'max' ? 'dishware' : 'cost'
}

export function asKind(value: unknown): ItemKind | null {
  return itemKinds.find(kind => kind === value) ?? null
}

export function tagKey(name: string, boom = false) {
  const key = name.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim().slice(0, 200)
  return boom ? `boom:${key}` : key
}

export function storeOf(tag: ItemTag | null, settings: ShopSettings) {
  if (!tag) return ''
  const exists = (id: string) => settings.shops.some(shop => shop.id === id)
  if (tag.store !== null && (tag.store === '' || exists(tag.store))) return tag.store
  return exists(settings.defaults[tag.kind]) ? settings.defaults[tag.kind] : ''
}
