import { createServerFn } from '@tanstack/react-start'
import { getCookie } from '@tanstack/react-start/server'
import { taskOrder, type Task, type TasksState } from '@/lib/tasks-types'

type Input = { data?: Record<string, unknown> }

async function authorised() {
  const auth = await import('@/server/orders-auth')
  return auth.sessionValid(getCookie(auth.ordersCookieName))
}

export const getTasks = createServerFn({ method: 'GET' }).handler(async (): Promise<TasksState> => {
  if (!(await authorised())) return { authed: false }
  try {
    const [store, orders] = await Promise.all([import('@/server/tasks-store'), import('@/server/orders-store')])
    const [tasks, list] = await Promise.all([store.listTasks(), orders.listOrders()])
    return { authed: true, tasks, orders: list.map(taskOrder) }
  } catch {
    return { authed: true, tasks: null, orders: [] }
  }
})

export const saveTasksFn = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ tasks: Task[] | null }> => {
  if (!(await authorised())) return { tasks: null }
  try {
    const store = await import('@/server/tasks-store')
    return { tasks: await store.applyTasks((context as unknown as Input).data?.ops) }
  } catch {
    return { tasks: null }
  }
})
