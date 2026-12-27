import { createFileRoute } from '@tanstack/react-router'
import { LocalPage } from '@/components/LocalPage'
import { localSeoHead } from '@/lib/content'

export const Route = createFileRoute('/ru_/hadera')({
  head: () => localSeoHead('hadera', 'ru'),
  component: () => <LocalPage pageKey="hadera" language="ru" />,
})
