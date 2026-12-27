import { createFileRoute } from '@tanstack/react-router'
import { LocalPage } from '@/components/LocalPage'
import { localSeoHead } from '@/lib/content'

export const Route = createFileRoute('/en_/hadera')({
  head: () => localSeoHead('hadera', 'en'),
  component: () => <LocalPage pageKey="hadera" language="en" />,
})
