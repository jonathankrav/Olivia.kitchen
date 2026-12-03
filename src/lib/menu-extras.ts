import { createServerFn } from '@tanstack/react-start'
import type { CustomDish } from '@/lib/dishes-types'
import type { PublicVariant } from '@/lib/menus-types'

export type SiteMenuData = { extras: CustomDish[]; variants: PublicVariant[] }

export const getMenuExtras = createServerFn({ method: 'GET' }).handler(async (): Promise<SiteMenuData> => {
  try {
    const orders = await import('@/server/orders-store')
    if (!orders.storeConfigured()) return { extras: [], variants: [] }
    const store = await import('@/server/menu-extras-store')
    const extras = await store.listExtras()
    const variants = await (await import('@/server/menus-store')).listPublicVariants().catch(() => [])
    return { extras, variants }
  } catch {
    return { extras: [], variants: [] }
  }
})
