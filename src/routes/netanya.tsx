import { createFileRoute } from '@tanstack/react-router'
import { LocalPage } from '@/components/LocalPage'
import { localSeoHead } from '@/lib/content'

export const Route = createFileRoute('/netanya')({
  head: () => localSeoHead('netanya', 'he'),
  component: () => <LocalPage pageKey="netanya" language="he" />,
})
