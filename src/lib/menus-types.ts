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
export type MenuKashrut = { type: KashrutType | ''; level: KashrutLevel | '' }

export function kashrutLabel(kashrut: MenuKashrut) {
  const type = kashrutTypes.find(entry => entry.id === kashrut.type)?.label
  if (!type) return ''
  const level = kashrut.type === 'nonkosher' ? undefined : kashrutLevels.find(entry => entry.id === kashrut.level)?.label
  return level ? `${type} · ${level.toLowerCase()}` : type
}

export type MenuPrice = { from: string; to: string; price: string; per: 'person' | 'total' }

export type MenuSet = {
  id: string
  kind: MenuKind
  name: string
  tags: string[]
  kashrut: MenuKashrut
  dishes: string[]
  extra: string
  prices: MenuPrice[]
  note: string
  at: number
}

export type MenusState =
  | { authed: false }
  | { authed: true; configured: boolean; menus: MenuSet[]; extras: CustomDish[] }
