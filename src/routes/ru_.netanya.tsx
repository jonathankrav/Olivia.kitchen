import { createFileRoute } from '@tanstack/react-router'
import { LocalPage } from '@/components/LocalPage'
import { localSeoHead } from '@/lib/content'

export const Route = createFileRoute('/ru_/netanya')({
  head: () => localSeoHead('netanya', 'ru'),
  component: () => <LocalPage pageKey="netanya" language="ru" />,
})
