import { createServerFn } from '@tanstack/react-start'
import { getCookie } from '@tanstack/react-start/server'
import type { MenuSet, MenusState } from '@/lib/menus-types'

type Input = { data?: Record<string, unknown> }

async function authorised() {
  const auth = await import('@/server/orders-auth')
  return auth.sessionValid(getCookie(auth.ordersCookieName))
}

export const getMenus = createServerFn({ method: 'GET' }).handler(async (): Promise<MenusState> => {
  if (!(await authorised())) return { authed: false }
  const orders = await import('@/server/orders-store')
  if (!orders.storeConfigured()) return { authed: true, configured: false, menus: [], extras: [] }
  try {
    const store = await import('@/server/menus-store')
    const extras = await import('@/server/menu-extras-store')
    return { authed: true, configured: true, menus: await store.listMenus(), extras: await extras.listExtras() }
  } catch {
    return { authed: true, configured: false, menus: [], extras: [] }
  }
})

export const saveMenuSet = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ menu: MenuSet | null }> => {
  if (!(await authorised())) return { menu: null }
  const input = (context as unknown as Input).data
  try {
    return { menu: await (await import('@/server/menus-store')).saveMenu(input?.menu) }
  } catch {
    return { menu: null }
  }
})

export const deleteMenuSet = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ ok: boolean }> => {
  if (!(await authorised())) return { ok: false }
  const input = (context as unknown as Input).data
  try {
    return { ok: await (await import('@/server/menus-store')).deleteMenu(input?.id) }
  } catch {
    return { ok: false }
  }
})
