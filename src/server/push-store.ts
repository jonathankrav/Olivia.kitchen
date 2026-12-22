import { createHash } from 'node:crypto'
import { command, storeConfigured } from '@/server/orders-store'

const hashKey = 'push_subs'

type Subscription = { endpoint: string; keys: { p256dh: string; auth: string } }
type Payload = { title: string; body: string; url: string }

export function pushReady() {
  return Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY)
}

export function publicKey() {
  return process.env.VAPID_PUBLIC_KEY ?? ''
}

function subscriptionId(endpoint: string) {
  return createHash('sha256').update(endpoint).digest('hex').slice(0, 24)
}

function valid(value: unknown): Subscription | null {
  if (!value || typeof value !== 'object') return null
  const item = value as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } }
  if (typeof item.endpoint !== 'string' || !item.endpoint.startsWith('https://') || item.endpoint.length > 800) return null
  const p256dh = item.keys?.p256dh
  const auth = item.keys?.auth
  if (typeof p256dh !== 'string' || typeof auth !== 'string' || p256dh.length > 200 || auth.length > 100) return null
  return { endpoint: item.endpoint, keys: { p256dh, auth } }
}

export async function saveSubscription(value: unknown): Promise<boolean> {
  const subscription = valid(value)
  if (!subscription || !storeConfigured()) return false
  await command(['HSET', hashKey, subscriptionId(subscription.endpoint), JSON.stringify({ ...subscription, at: new Date().toISOString() })])
  return true
}

export async function removeSubscription(endpoint: unknown): Promise<boolean> {
  if (typeof endpoint !== 'string' || !storeConfigured()) return false
  await command(['HDEL', hashKey, subscriptionId(endpoint)])
  return true
}

async function allSubscriptions() {
  if (!storeConfigured()) return []
  const flat = (await command(['HGETALL', hashKey])) as string[] | null
  const list: { id: string; subscription: Subscription }[] = []
  for (let index = 0; flat && index + 1 < flat.length; index += 2) {
    try {
      const subscription = valid(JSON.parse(flat[index + 1]))
      if (subscription) list.push({ id: flat[index], subscription })
    } catch {
      continue
    }
  }
  return list
}

export async function countSubscriptions() {
  return (await allSubscriptions()).length
}

export async function sendPush(payload: Payload): Promise<{ sent: number; failed: number }> {
  if (!pushReady()) return { sent: 0, failed: 0 }
  const module = await import('web-push')
  const webpush = (module as unknown as { default?: typeof module }).default ?? module
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:chef@olivia.kitchen', process.env.VAPID_PUBLIC_KEY ?? '', process.env.VAPID_PRIVATE_KEY ?? '')
  const list = await allSubscriptions()
  let sent = 0
  let failed = 0
  await Promise.all(list.map(async ({ id, subscription }) => {
    try {
      await webpush.sendNotification(subscription, JSON.stringify(payload), { TTL: 86400, timeout: 8000 })
      sent += 1
    } catch (error) {
      failed += 1
      const code = (error as { statusCode?: number }).statusCode
      if (code === 404 || code === 410) await command(['HDEL', hashKey, id]).catch(() => null)
    }
  }))
  return { sent, failed }
}

export async function notifyNewOrder(input: unknown, orderId?: string | null): Promise<boolean> {
  if (!pushReady() || !input || typeof input !== 'object') return false
  const fields = input as Record<string, unknown>
  const text = (key: string) => (typeof fields[key] === 'string' ? (fields[key] as string).trim().slice(0, 80) : '')
  const parts = [text('name'), text('date'), text('guests') ? `${text('guests')} гост.` : ''].filter(Boolean)
  const result = await sendPush({ title: 'Новая заявка с сайта', body: parts.join(', ') || 'Откройте заявки', url: orderId ? `/orders?open=${orderId}` : '/orders' })
  return result.sent > 0
}
