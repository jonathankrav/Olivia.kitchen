import { createServerFn } from '@tanstack/react-start'
import type { CustomDish } from '@/lib/dishes-types'
import type { PublicVariant, Translation } from '@/lib/menus-types'

export type SiteMenuData = { extras: CustomDish[]; variants: PublicVariant[]; translations: Record<string, Translation> }

export const getMenuExtras = createServerFn({ method: 'GET' }).handler(async (): Promise<SiteMenuData> => {
  try {
    const orders = await import('@/server/orders-store')
    if (!orders.storeConfigured()) return { extras: [], variants: [], translations: {} }
    const store = await import('@/server/menu-extras-store')
    const extras = await store.listExtras()
    const menus = await import('@/server/menus-store')
    const variants = await menus.listPublicVariants().catch(() => [])
    const translations = variants.length > 0 ? await menus.listTranslations().catch(() => ({})) : {}
    return { extras, variants, translations }
  } catch {
    return { extras: [], variants: [], translations: {} }
  }
})
