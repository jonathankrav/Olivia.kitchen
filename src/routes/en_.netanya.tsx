import { createFileRoute } from '@tanstack/react-router'
import { LocalPage } from '@/components/LocalPage'
import { localSeoHead } from '@/lib/content'

export const Route = createFileRoute('/en_/netanya')({
  head: () => localSeoHead('netanya', 'en'),
  component: () => <LocalPage pageKey="netanya" language="en" />,
})
