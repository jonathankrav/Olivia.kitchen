import { createFileRoute } from '@tanstack/react-router'
import { GuestBooks } from '@/components/GuestBooks'
import { getGuestAccess } from '@/lib/book'

export const Route = createFileRoute('/guests')({
  head: () => ({
    meta: [
      { title: 'Recipe book' },
      { name: 'robots', content: 'noindex, nofollow, noarchive' },
    ],
  }),
  loader: () => getGuestAccess(),
  component: GuestsPage,
})

function GuestsPage() {
  const state = Route.useLoaderData()
  return <GuestBooks authed={state.authed} />
}
