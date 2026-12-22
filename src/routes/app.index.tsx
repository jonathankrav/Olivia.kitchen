import { createFileRoute } from '@tanstack/react-router'
import { OrdersLogin } from '@/components/Orders'
import { TodayPage } from '@/components/AppPages'
import { getOrders } from '@/lib/orders'

export const Route = createFileRoute('/app/')({
  head: () => ({
    meta: [
      { title: 'Olivia' },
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
  loader: () => getOrders(),
  component: Page,
})

function Page() {
  const state = Route.useLoaderData()
  if (!state.authed) return <OrdersLogin title="Olivia" />
  return <TodayPage orders={state.orders} />
}
