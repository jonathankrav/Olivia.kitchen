import type { CustomDish } from '@/lib/dishes-types'

export const menuKinds = [
  { id: 'buffet', label: 'Фуршет' },
  { id: 'full', label: 'Полное меню' },
] as const
export type MenuKind = (typeof menuKinds)[number]['id']

export const presetTags = ['Лофты', 'Виллы', 'Квартиры', 'Пикники'] as const

export type MenuSet = {
  id: string
  kind: MenuKind
  name: string
  tags: string[]
  dishes: string[]
  extra: string
  note: string
  at: number
}

export type MenusState =
  | { authed: false }
  | { authed: true; configured: boolean; menus: MenuSet[]; extras: CustomDish[] }
