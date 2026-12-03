import type { CustomDish } from '@/lib/dishes-types'

export const menuKinds = [
  { id: 'buffet', label: 'Фуршет' },
  { id: 'full', label: 'Полное меню' },
] as const
export type MenuKind = (typeof menuKinds)[number]['id']

export const presetTags = ['Лофты', 'Виллы', 'Квартиры', 'Пикники'] as const

export const kashrutTypes = [
  { id: 'meat', label: 'Мясное' },
  { id: 'dairy', label: 'Молочное' },
  { id: 'nonkosher', label: 'Некошерное' },
] as const
export const kashrutLevels = [
  { id: 'kosher', label: 'Кошерное' },
  { id: 'style', label: 'Кошер-стайл' },
] as const
export type KashrutType = (typeof kashrutTypes)[number]['id']
export type KashrutLevel = (typeof kashrutLevels)[number]['id']
export type MenuKashrut = { type: KashrutType; levels: KashrutLevel[] }

export function kashrutLabel(entry: MenuKashrut) {
  const type = kashrutTypes.find(item => item.id === entry.type)?.label
  if (!type) return ''
  const levels = entry.type === 'nonkosher' ? [] : kashrutLevels.filter(item => entry.levels.includes(item.id)).map(item => item.label.toLowerCase())
  return levels.length > 0 ? `${type} · ${levels.join(' и ')}` : type
}

export function kashrutText(list: MenuKashrut[]) {
  return list.map(kashrutLabel).filter(Boolean).join(' + ')
}

export type MenuPrice = { from: string; to: string; price: string; per: 'person' | 'total' }

export type MenuSet = {
  id: string
  kind: MenuKind
  name: string
  nameEn: string
  nameHe: string
  autoEn: boolean
  autoHe: boolean
  published: boolean
  tags: string[]
  kashrut: MenuKashrut[]
  dishes: string[]
  extra: string
  prices: MenuPrice[]
  note: string
  at: number
}

export type Translation = { en: string; he: string; auto: boolean }

export type MenusState =
  | { authed: false }
  | { authed: true; configured: boolean; menus: MenuSet[]; extras: CustomDish[]; translations: Record<string, Translation> }

export type PublicVariant = {
  id: string
  kind: MenuKind
  name: { ru: string; en: string; he: string }
  tags: string[]
  kashrut: MenuKashrut[]
  dishes: string[]
  fromPrice: number | null
}
