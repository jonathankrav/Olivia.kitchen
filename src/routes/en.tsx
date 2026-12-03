import { createFileRoute } from '@tanstack/react-router'
import { Landing } from '@/components/Landing'
import { seoHead } from '@/lib/content'
import { getMenuExtras } from '@/lib/menu-extras'

export const Route = createFileRoute('/en')({
  head: ({ loaderData }) => seoHead('en', loaderData?.extras),
  loader: () => getMenuExtras(),
  component: Page,
})

function Page() {
  return <Landing language="en" data={Route.useLoaderData()} />
}
