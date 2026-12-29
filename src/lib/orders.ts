import { createServerFn } from '@tanstack/react-start'
import { deleteCookie, getCookie, setCookie } from '@tanstack/react-start/server'
import type { Order, OrdersState } from '@/lib/orders-types'
import type { Recipe } from '@/lib/dishes-types'
import type { ItemTag, ShopSettings } from '@/lib/shops-types'

export type ShoppingState = { authed: false } | { authed: true; order: Order | null; recipes: Record<string, Recipe>; shopping: ShopSettings; tags: Record<string, ItemTag> }

const noShops: ShopSettings = { shops: [], defaults: { food: '', produce: '', dishware: '' }, main: {} }

type Input = { data?: Record<string, unknown> }

async function priceOrders(orders: Order[]): Promise<Order[]> {
  const dishes = await import('@/server/dishes-store')
  const { withListCost } = await import('@/lib/list-cost')
  const recipes = await dishes.listRecipes().catch(() => null)
  return recipes ? orders.map(order => withListCost(order, recipes)) : orders
}

async function priceOrder(order: Order | null): Promise<Order | null> {
  return order ? (await priceOrders([order]))[0] : null
}

async function authorised() {
  const auth = await import('@/server/orders-auth')
  return auth.sessionValid(getCookie(auth.ordersCookieName))
}

export const getOrders = createServerFn({ method: 'GET' }).handler(async (): Promise<OrdersState> => {
  if (!(await authorised())) return { authed: false }
  const store = await import('@/server/orders-store')
  try {
    const extras = store.storeConfigured() ? await (await import('@/server/menu-extras-store')).listExtras().catch(() => []) : []
    return { authed: true, configured: store.storeConfigured(), orders: await priceOrders(await store.listOrders()), extras }
  } catch {
    return { authed: true, configured: false, orders: [], extras: [] }
  }
})

export const loginOrders = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ ok: boolean }> => {
  const auth = await import('@/server/orders-auth')
  const input = (context as unknown as Input).data
  if (!auth.passwordMatches(input?.password)) {
    await new Promise(resolve => setTimeout(resolve, 800))
    return { ok: false }
  }
  setCookie(auth.ordersCookieName, auth.sessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 60,
    path: '/',
  })
  return { ok: true }
})

export const logoutOrders = createServerFn({ method: 'POST' }).handler(async (): Promise<{ ok: boolean }> => {
  const auth = await import('@/server/orders-auth')
  deleteCookie(auth.ordersCookieName, { path: '/' })
  return { ok: true }
})

export const emailOrder = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ ok: boolean }> => {
  if (!(await authorised())) return { ok: false }
  const store = await import('@/server/orders-store')
  try {
    const order = await store.getOrder((context as unknown as Input).data?.id)
    if (!order) return { ok: false }
    const backup = await import('@/server/orders-backup')
    return { ok: await backup.emailOrderFile(order) }
  } catch {
    return { ok: false }
  }
})

export const getShopping = createServerFn({ method: 'GET' }).handler(async (context): Promise<ShoppingState> => {
  if (!(await authorised())) return { authed: false }
  const store = await import('@/server/orders-store')
  try {
    const order = await store.getOrder((context as unknown as Input).data?.id)
    if (!order) return { authed: true, order: null, recipes: {}, shopping: noShops, tags: {} }
    const dishes = await import('@/server/dishes-store')
    const sorting = await import('@/server/shops-store')
    const [recipes, shopping, tags] = await Promise.all([dishes.listRecipes(), sorting.getSettings(), sorting.listTags()])
    return { authed: true, order, recipes, shopping, tags }
  } catch {
    return { authed: true, order: null, recipes: {}, shopping: noShops, tags: {} }
  }
})

export const updateOrder = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ order: Order | null }> => {
  if (!(await authorised())) return { order: null }
  const store = await import('@/server/orders-store')
  const input = (context as unknown as Input).data
  try {
    return { order: await priceOrder(await store.updateOrder(input?.id, input?.patch)) }
  } catch {
    return { order: null }
  }
})

export const createOrder = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ order: Order | null }> => {
  if (!(await authorised())) return { order: null }
  const store = await import('@/server/orders-store')
  try {
    return { order: await priceOrder(await store.createManualOrder((context as unknown as Input).data)) }
  } catch {
    return { order: null }
  }
})

export const getPersonalLists = createServerFn({ method: 'GET' }).handler(async (): Promise<{ lists: Order[] | null }> => {
  if (!(await authorised())) return { lists: null }
  const store = await import('@/server/orders-store')
  try {
    return { lists: await store.listPersonal() }
  } catch {
    return { lists: null }
  }
})

export const createPersonalList = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ order: Order | null }> => {
  if (!(await authorised())) return { order: null }
  const store = await import('@/server/orders-store')
  try {
    return { order: await store.createPersonal((context as unknown as Input).data?.name) }
  } catch {
    return { order: null }
  }
})

export const removeOrder = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ ok: boolean }> => {
  if (!(await authorised())) return { ok: false }
  const store = await import('@/server/orders-store')
  try {
    const id = (context as unknown as Input).data?.id
    const ok = await store.deleteOrder(id)
    if (ok) await (await import('@/server/tasks-store')).removeOrderTasks(id).catch(() => null)
    return { ok }
  } catch {
    return { ok: false }
  }
})

export const importOrderFn = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ order: Order | null }> => {
  if (!(await authorised())) return { order: null }
  const store = await import('@/server/orders-store')
  try {
    const raw = (context as unknown as Input).data?.json
    const parsed = typeof raw === 'string' && raw.length < 60000 ? JSON.parse(raw) : null
    return { order: await priceOrder(await store.importOrder(parsed)) }
  } catch {
    return { order: null }
  }
})

export const getMenuImageFn = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ image: string | null }> => {
  if (!(await authorised())) return { image: null }
  const store = await import('@/server/orders-store')
  try {
    return { image: await store.getMenuImage((context as unknown as Input).data?.id) }
  } catch {
    return { image: null }
  }
})

export const setMenuImageFn = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ order: Order | null }> => {
  if (!(await authorised())) return { order: null }
  const store = await import('@/server/orders-store')
  const input = (context as unknown as Input).data
  try {
    return { order: await priceOrder(await store.setMenuImage(input?.id, input?.image ?? null)) }
  } catch {
    return { order: null }
  }
})

export const listBoomPhotosFn = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ items: string[] | null }> => {
  if (!(await authorised())) return { items: null }
  const store = await import('@/server/orders-store')
  try {
    return { items: await store.listBoomPhotos((context as unknown as Input).data?.id) }
  } catch {
    return { items: null }
  }
})

export const getBoomPhotoFn = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ image: string | null }> => {
  if (!(await authorised())) return { image: null }
  const store = await import('@/server/orders-store')
  const input = (context as unknown as Input).data
  try {
    return { image: await store.getBoomPhoto(input?.id, input?.item) }
  } catch {
    return { image: null }
  }
})

export const setBoomPhotoFn = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ ok: boolean }> => {
  if (!(await authorised())) return { ok: false }
  const store = await import('@/server/orders-store')
  const input = (context as unknown as Input).data
  try {
    return { ok: await store.setBoomPhoto(input?.id, input?.item, input?.image ?? null) }
  } catch {
    return { ok: false }
  }
})
