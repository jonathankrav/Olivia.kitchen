import { createFileRoute } from '@tanstack/react-router'
import { BookLogin, RecipeBook } from '@/components/RecipeBook'
import { getBookHe } from '@/lib/book'

export const Route = createFileRoute('/kniga_heb')({
  head: () => ({
    meta: [
      { title: 'ספר מתכונים' },
      { name: 'robots', content: 'noindex, nofollow, noarchive' },
    ],
    links: [
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Amatic+SC:wght@700&family=Caveat:wght@500;700&family=Marck+Script&display=swap' },
    ],
  }),
  loader: () => getBookHe(),
  component: BookPageHe,
})

function BookPageHe() {
  const state = Route.useLoaderData()
  return state.authed ? <RecipeBook book={state.book} locale="he" /> : <BookLogin locale="he" />
}
