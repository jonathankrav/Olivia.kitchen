import { createFileRoute } from '@tanstack/react-router'
import { OrdersLogin } from '@/components/Orders'
import { TodayPage } from '@/components/AppPages'
import { getOrders } from '@/lib/orders'
import { getTasks } from '@/lib/tasks'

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
  loader: async () => {
    const [state, tasks] = await Promise.all([getOrders(), getTasks()])
    return { state, tasks: tasks.authed ? tasks : null }
  },
  component: Page,
})

function Page() {
  const { state, tasks } = Route.useLoaderData()
  if (!state.authed) return <OrdersLogin title="Olivia" />
  return <TodayPage orders={state.orders} tasks={tasks?.tasks ?? []} taskOrders={tasks?.orders ?? []} />
}
