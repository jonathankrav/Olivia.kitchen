import { createFileRoute } from '@tanstack/react-router'
import { OrdersLogin } from '@/components/Orders'
import { ShoppingHub } from '@/components/AppPages'
import { getOrders, getPersonalLists } from '@/lib/orders'

export const Route = createFileRoute('/app/shopping')({
  head: () => ({
    meta: [
      { title: 'Закупки' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { name: 'robots', content: 'noindex, nofollow, noarchive' },
      { name: 'theme-color', content: '#354737' },
      { name: 'mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-title', content: 'Olivia' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
    ],
    links: [{ rel: 'manifest', href: '/manifest.webmanifest' }],
  }),
  loader: async () => {
    const [state, personal] = await Promise.all([getOrders(), getPersonalLists()])
    return { state, lists: personal.lists }
  },
  component: Page,
})

function Page() {
  const { state, lists } = Route.useLoaderData()
  if (!state.authed) return <OrdersLogin title="Закупки" />
  return <ShoppingHub orders={state.orders} lists={lists} />
}
