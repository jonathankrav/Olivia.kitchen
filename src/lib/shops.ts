import { createServerFn } from '@tanstack/react-start'
import { getCookie } from '@tanstack/react-start/server'
import type { ItemTag, ShopSettings } from '@/lib/shops-types'

type Input = { data?: Record<string, unknown> }

async function authorised() {
  const auth = await import('@/server/orders-auth')
  return auth.sessionValid(getCookie(auth.ordersCookieName))
}

export type ShopsState = { authed: false } | { authed: true; settings: ShopSettings | null }

export const getShops = createServerFn({ method: 'GET' }).handler(async (): Promise<ShopsState> => {
  if (!(await authorised())) return { authed: false }
  const store = await import('@/server/shops-store')
  return { authed: true, settings: await store.getSettings().catch(() => null) }
})

export const saveShopsFn = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ settings: ShopSettings | null }> => {
  if (!(await authorised())) return { settings: null }
  const store = await import('@/server/shops-store')
  return { settings: await store.saveSettings((context as unknown as Input).data?.settings).catch(() => null) }
})

export const saveTagFn = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ ok: boolean }> => {
  if (!(await authorised())) return { ok: false }
  const store = await import('@/server/shops-store')
  const input = (context as unknown as Input).data
  return { ok: await store.saveTag(input?.key, input?.tag).catch(() => false) }
})

export const carryTagFn = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ tag: ItemTag | null }> => {
  if (!(await authorised())) return { tag: null }
  const store = await import('@/server/shops-store')
  const input = (context as unknown as Input).data
  return { tag: await store.carryTag(input?.from, input?.to).catch(() => null) }
})

export const classifyFn = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ ok: boolean; tags: Record<string, ItemTag> }> => {
  if (!(await authorised())) return { ok: false, tags: {} }
  const store = await import('@/server/shops-store')
  return store.classifyItems((context as unknown as Input).data?.names).catch(() => ({ ok: false, tags: {} }))
})
