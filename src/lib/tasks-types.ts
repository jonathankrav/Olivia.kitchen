import { eventDateISO, type Order } from '@/lib/orders-types'

export type TaskItem = { id: string; text: string; done: boolean }

export type Task = { id: string; title: string; date: string; time: string; done: boolean; orderId: string | null; items: TaskItem[]; createdAt: string }

export type TaskOp =
  | { type: 'add'; task: Task }
  | { type: 'edit'; id: string; title?: string; date?: string; time?: string }
  | { type: 'done'; id: string; done: boolean }
  | { type: 'items'; id: string; add: { id: string; text: string }[] }
  | { type: 'item'; id: string; itemId: string; done?: boolean; text?: string; removed?: boolean }
  | { type: 'remove'; id: string }

export type TaskOrder = { id: string; name: string; iso: string | null; guests: string; open: boolean }

export type TasksState = { authed: false } | { authed: true; tasks: Task[] | null; orders: TaskOrder[] }

export function taskOrder(order: Order): TaskOrder {
  return { id: order.id, name: order.name || order.phone || 'Без имени', iso: eventDateISO(order.date), guests: order.confirmedGuests || order.guests, open: order.status !== 'cancelled' && order.status !== 'done' }
}

export function taskDone(task: Task) {
  return task.items.length > 0 ? task.items.every(item => item.done) : task.done
}

function applyOne(task: Task, op: TaskOp): Task {
  if (op.type === 'edit') return { ...task, ...(op.title ? { title: op.title } : {}), ...(op.date !== undefined ? { date: op.date } : {}), ...(op.time !== undefined ? { time: op.time } : {}) }
  if (op.type === 'done') return { ...task, done: op.done, items: task.items.map(item => ({ ...item, done: op.done })) }
  if (op.type === 'items') return { ...task, items: [...task.items, ...op.add.filter(entry => !task.items.some(item => item.id === entry.id)).map(entry => ({ ...entry, done: false }))] }
  if (op.type === 'item') {
    if (op.removed) return { ...task, items: task.items.filter(item => item.id !== op.itemId) }
    return { ...task, items: task.items.map(item => (item.id === op.itemId ? { ...item, ...(op.done !== undefined ? { done: op.done } : {}), ...(op.text ? { text: op.text } : {}) } : item)) }
  }
  return task
}

export function applyTaskOps(tasks: Task[], ops: TaskOp[]): Task[] {
  let list = tasks
  for (const op of ops) {
    if (op.type === 'add') list = list.some(task => task.id === op.task.id) ? list : [...list, op.task]
    else if (op.type === 'remove') list = list.filter(task => task.id !== op.id)
    else list = list.map(task => (task.id === op.id ? applyOne(task, op) : task))
  }
  return list
}

export function todayISO() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' })
}

export function shiftISO(iso: string, days: number) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10)
}

export function dayLabel(iso: string, today: string) {
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  const weekday = date.toLocaleDateString('ru-RU', { weekday: 'long', timeZone: 'UTC' })
  const text = date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' })
  const near = iso === today ? 'Сегодня, ' : iso === shiftISO(today, 1) ? 'Завтра, ' : ''
  return `${near}${near ? weekday : weekday.charAt(0).toUpperCase() + weekday.slice(1)}, ${text}`
}

export function sortTasks(tasks: Task[]) {
  return [...tasks].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') || (a.time || '99').localeCompare(b.time || '99') || a.createdAt.localeCompare(b.createdAt))
}

export function visibleTasks(tasks: Task[], orders: TaskOrder[]) {
  return sortTasks(tasks.filter(task => task.orderId === null || orders.some(order => order.id === task.orderId && order.open)))
}
