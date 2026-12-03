import { createFileRoute } from '@tanstack/react-router'
import { MenusApp } from '@/components/Menus'
import { OrdersLogin } from '@/components/Orders'
import { getMenus } from '@/lib/menus'

export const Route = createFileRoute('/menus')({
  head: () => ({
    meta: [
      { title: 'Готовые меню' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'robots', content: 'noindex, nofollow, noarchive' },
    ],
  }),
  loader: () => getMenus(),
  component: MenusPage,
})

function MenusPage() {
  const state = Route.useLoaderData()
  return state.authed ? <MenusApp initial={state.menus} extras={state.extras} translations={state.translations} configured={state.configured} /> : <OrdersLogin title="Готовые меню" />
}
