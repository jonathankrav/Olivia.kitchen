import { createFileRoute } from '@tanstack/react-router'
import { BoomApp } from '@/components/Boom'
import { OrdersLogin } from '@/components/Orders'
import { getShopping } from '@/lib/orders'

type Call<T> = (options: { data: Record<string, unknown> }) => Promise<T>

export const Route = createFileRoute('/boom/$orderId')({
  head: () => ({
    meta: [
      { title: 'Закупка Boom' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'robots', content: 'noindex, nofollow, noarchive' },
    ],
  }),
  loader: ({ params }) => (getShopping as unknown as Call<Awaited<ReturnType<typeof getShopping>>>)({ data: { id: params.orderId } }),
  component: BoomPage,
})

function BoomPage() {
  const state = Route.useLoaderData()
  if (!state.authed) return <OrdersLogin title="Закупка Boom" />
  return <BoomApp order={state.order} />
}
