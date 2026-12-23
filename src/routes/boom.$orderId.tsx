import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/boom/$orderId')({
  beforeLoad: ({ params }) => {
    throw redirect({ href: `/shopping/${encodeURIComponent(params.orderId)}?shop=boom` })
  },
})
