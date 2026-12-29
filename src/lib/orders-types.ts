export type OrderStatus = 'new' | 'talking' | 'confirmed' | 'done' | 'cancelled'

export const orderStatuses: { value: OrderStatus; label: string }[] = [
  { value: 'new', label: 'Новая' },
  { value: 'talking', label: 'Согласование' },
  { value: 'confirmed', label: 'Подтверждена' },
  { value: 'done', label: 'Выполнена' },
  { value: 'cancelled', label: 'Отменена' },
]

export type Receipt = { id: string; date: string; no: number; sum: string }

export type PostedCosts = { cost?: number; dishware?: number }

export type Shopping = {
  checked: string[]
  actual: string
  finished: boolean
  estimate: number | null
  finishedAt: string | null
  extra?: { id: string; name: string; qty: string; price?: string }[]
  names?: Record<string, string>
  qtys?: Record<string, string>
  prices?: Record<string, string>
  receipts?: Record<string, Receipt[]>
  posted?: PostedCosts
}

export type Boom = {
  items: { id: string; name: string; qty: string; price?: string }[]
  checked: string[]
  total?: string
  receipts?: string[]
  slips?: Omit<Receipt, 'sum'>[]
}

export type ListCost = { sum: number; fact: boolean; unpriced: number; receipts: number }

export type Order = {
  id: string
  createdAt: string
  source: 'site' | 'manual'
  name: string
  phone: string
  email: string
  date: string
  guests: string
  confirmedGuests: string | null
  menuApprovedAt: string | null
  cuisine: string
  language: string
  message: string
  origin?: string
  status: OrderStatus
  cost: number | null
  revenue: number | null
  expectations: string
  result: string
  proposedMenu: string[]
  finalMenu: string[] | null
  dishware: number | null
  other: number | null
  otherNote: string
  notes: string
  shopping: Shopping | null
  menuImage?: boolean
  personal?: boolean
  boom?: Boom | null
  listCost?: ListCost | null
}

export type OrderPatch = Partial<Pick<Order, 'shopping' | 'boom' | 'status' | 'cost' | 'revenue' | 'expectations' | 'result' | 'proposedMenu' | 'finalMenu' | 'dishware' | 'other' | 'otherNote' | 'notes' | 'name' | 'phone' | 'email' | 'date' | 'guests' | 'cuisine' | 'message' | 'confirmedGuests' | 'menuApprovedAt'>> & { boomMarks?: Record<string, boolean>; boomNames?: Record<string, string>; shopEdits?: unknown }

export type OrdersState = { authed: false } | { authed: true; configured: boolean; orders: Order[]; extras: { ru: string; category: number }[] }

type Costs = Pick<Order, 'cost' | 'dishware' | 'other' | 'listCost'>

export function plannedCost(order: Pick<Order, 'cost' | 'dishware'>) {
  return order.cost === null && order.dishware === null ? null : (order.cost ?? 0) + (order.dishware ?? 0)
}

export function orderExpenses(order: Costs) {
  return (order.listCost ? order.listCost.sum : plannedCost(order) ?? 0) + (order.other ?? 0)
}

export function orderProfit(order: Costs & Pick<Order, 'revenue'>) {
  return order.revenue === null ? null : order.revenue - orderExpenses(order)
}

function parseEventDate(value: string): { year: number; month: number; day: number } | null {
  const text = value.trim()
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text)
  const local = /^(\d{1,2})[./-](\d{1,2})[./-](\d{2}|\d{4})$/.exec(text)
  let year = 0
  let month = 0
  let day = 0
  if (iso) {
    year = Number(iso[1])
    month = Number(iso[2])
    day = Number(iso[3])
  } else if (local) {
    day = Number(local[1])
    month = Number(local[2])
    year = Number(local[3]) < 100 ? 2000 + Number(local[3]) : Number(local[3])
  } else return null
  const date = new Date(Date.UTC(year, month - 1, day))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null
  return { year, month, day }
}

export function eventDateISO(value: string) {
  const parts = parseEventDate(value)
  return parts ? `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}` : null
}

export function formatEventDate(value: string) {
  const parts = parseEventDate(value)
  if (!parts) return value.trim()
  const weekday = new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).toLocaleDateString('he-IL', { weekday: 'long', timeZone: 'UTC' })
  return `${String(parts.day).padStart(2, '0')}.${String(parts.month).padStart(2, '0')}.${parts.year}, ${weekday}`
}

export const cuisineOptions: { value: string; label: string }[] = [
  { value: 'israeli', label: 'Израильская' },
  { value: 'italian', label: 'Итальянская' },
  { value: 'azerbaijani', label: 'Азербайджанская' },
  { value: 'inspiration', label: 'Выбор Оливии' },
]

export function cuisineLabel(value: string) {
  return cuisineOptions.find(item => item.value === value)?.label ?? value
}
