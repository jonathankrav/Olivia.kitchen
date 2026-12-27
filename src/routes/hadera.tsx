import { createFileRoute } from '@tanstack/react-router'
import { LocalPage } from '@/components/LocalPage'
import { localSeoHead } from '@/lib/content'

export const Route = createFileRoute('/hadera')({
  head: () => localSeoHead('hadera', 'he'),
  component: () => <LocalPage pageKey="hadera" language="he" />,
})
