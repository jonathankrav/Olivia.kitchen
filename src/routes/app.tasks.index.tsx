import { createFileRoute } from '@tanstack/react-router'
import { OrdersLogin } from '@/components/Orders'
import { TasksPage } from '@/components/Tasks'
import { getTasks } from '@/lib/tasks'

export const Route = createFileRoute('/app/tasks/')({
  head: () => ({
    meta: [
      { title: 'Дела' },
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
  loader: () => getTasks(),
  component: Page,
})

function Page() {
  const state = Route.useLoaderData()
  if (!state.authed) return <OrdersLogin title="Дела" />
  return <TasksPage initial={state.tasks} orders={state.orders} />
}
