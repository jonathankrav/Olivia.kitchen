import { createServerFn } from '@tanstack/react-start'
import { getCookie } from '@tanstack/react-start/server'

type Input = { data?: Record<string, unknown> }

export type PushState = { authed: false } | { authed: true; ready: boolean; publicKey: string; count: number }

async function authorised() {
  const auth = await import('@/server/orders-auth')
  return auth.sessionValid(getCookie(auth.ordersCookieName))
}

export const getPushState = createServerFn({ method: 'POST' }).handler(async (): Promise<PushState> => {
  if (!(await authorised())) return { authed: false }
  const store = await import('@/server/push-store')
  try {
    return { authed: true, ready: store.pushReady(), publicKey: store.publicKey(), count: await store.countSubscriptions() }
  } catch {
    return { authed: true, ready: false, publicKey: '', count: 0 }
  }
})

export const pushSubscribe = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ ok: boolean }> => {
  if (!(await authorised())) return { ok: false }
  const store = await import('@/server/push-store')
  try {
    return { ok: await store.saveSubscription((context as unknown as Input).data?.subscription) }
  } catch {
    return { ok: false }
  }
})

export const pushUnsubscribe = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ ok: boolean }> => {
  if (!(await authorised())) return { ok: false }
  const store = await import('@/server/push-store')
  try {
    return { ok: await store.removeSubscription((context as unknown as Input).data?.endpoint) }
  } catch {
    return { ok: false }
  }
})

export const pushTest = createServerFn({ method: 'POST' }).handler(async (): Promise<{ sent: number; failed: number }> => {
  if (!(await authorised())) return { sent: 0, failed: 0 }
  const store = await import('@/server/push-store')
  try {
    return await store.sendPush({ title: 'Olivia’s Kitchen', body: 'Уведомления работают.', url: '/app' })
  } catch {
    return { sent: 0, failed: 1 }
  }
})
