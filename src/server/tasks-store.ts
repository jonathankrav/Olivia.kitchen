import { command, storeConfigured } from '@/server/orders-store'
import { applyTaskOps, type Task, type TaskItem, type TaskOp } from '@/lib/tasks-types'

const hashKey = 'tasks'

function line(value: unknown, limit: number) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, limit) : ''
}

function idOf(value: unknown) {
  return typeof value === 'string' && /^[\w-]{1,80}$/.test(value) ? value : ''
}

function dateOf(value: unknown) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : ''
}

function timeOf(value: unknown) {
  return typeof value === 'string' && /^\d{2}:\d{2}$/.test(value) ? value : ''
}

function itemsOf(value: unknown): TaskItem[] {
  const items: TaskItem[] = []
  for (const entry of Array.isArray(value) ? value.slice(0, 300) : []) {
    const raw = (entry ?? {}) as Record<string, unknown>
    const id = idOf(raw.id)
    const text = line(raw.text, 300)
    if (id && text && !items.some(item => item.id === id)) items.push({ id, text, done: raw.done === true })
  }
  return items
}

function taskOf(value: unknown): Task | null {
  const raw = (value ?? {}) as Record<string, unknown>
  const id = idOf(raw.id)
  const title = line(raw.title, 200)
  if (!id || !title) return null
  return { id, title, date: dateOf(raw.date), time: timeOf(raw.time), done: raw.done === true, orderId: idOf(raw.orderId) || null, items: itemsOf(raw.items), createdAt: line(raw.createdAt, 40) || new Date().toISOString() }
}

function opOf(value: unknown): TaskOp | null {
  const raw = (value ?? {}) as Record<string, unknown>
  if (raw.type === 'add') {
    const task = taskOf(raw.task)
    return task ? { type: 'add', task } : null
  }
  const id = idOf(raw.id)
  if (!id) return null
  if (raw.type === 'edit') return { type: 'edit', id, title: line(raw.title, 200) || undefined, date: typeof raw.date === 'string' ? dateOf(raw.date) : undefined, time: typeof raw.time === 'string' ? timeOf(raw.time) : undefined }
  if (raw.type === 'done') return { type: 'done', id, done: raw.done === true }
  if (raw.type === 'items') return { type: 'items', id, add: itemsOf(raw.add).map(item => ({ id: item.id, text: item.text })) }
  if (raw.type === 'item') return { type: 'item', id, itemId: idOf(raw.itemId), done: typeof raw.done === 'boolean' ? raw.done : undefined, text: line(raw.text, 300) || undefined, removed: raw.removed === true }
  if (raw.type === 'remove') return { type: 'remove', id }
  return null
}

export async function listTasks(): Promise<Task[]> {
  if (!storeConfigured()) return []
  const values = await command(['HVALS', hashKey])
  const tasks: Task[] = []
  for (const raw of Array.isArray(values) ? values : []) {
    try {
      const task = taskOf(JSON.parse(String(raw)))
      if (task) tasks.push(task)
    } catch {}
  }
  return tasks
}

export async function applyTasks(input: unknown): Promise<Task[] | null> {
  if (!storeConfigured() || !Array.isArray(input)) return null
  const ops = input.slice(0, 500).map(opOf).filter((op): op is TaskOp => op !== null)
  const before = await listTasks()
  const after = applyTaskOps(before, ops)
  const touched = new Set(ops.map(op => (op.type === 'add' ? op.task.id : op.id)))
  const changed = after.filter(task => touched.has(task.id))
  const removed = before.filter(task => touched.has(task.id) && !after.some(known => known.id === task.id))
  if (changed.length > 0) await command(['HSET', hashKey, ...changed.flatMap(task => [task.id, JSON.stringify(task)])])
  if (removed.length > 0) await command(['HDEL', hashKey, ...removed.map(task => task.id)])
  return after
}

export async function removeOrderTasks(orderId: unknown) {
  const ids = (await listTasks()).filter(task => task.orderId !== null && task.orderId === orderId).map(task => task.id)
  if (ids.length > 0) await command(['HDEL', hashKey, ...ids])
}
