import { randomBytes } from 'node:crypto'
import { command, storeConfigured } from '@/server/orders-store'

const credentialsKey = 'passkeys'
const allowedHosts = ['olivia.kitchen', 'www.olivia.kitchen', 'olivia-kitchen-test.vercel.app', 'localhost']

export const challengeCookie = 'ok_pk_challenge'

export type StoredPasskey = {
  id: string
  publicKey: string
  counter: number
  transports: string[]
  name: string
  at: string
}

export function relyingParty(hostHeader: string | undefined) {
  const host = (hostHeader ?? '').toLowerCase()
  const name = host.split(':')[0]
  if (!allowedHosts.includes(name)) return null
  return { rpID: name.replace(/^www\./, ''), origin: name === 'localhost' ? `http://${host}` : `https://${name}` }
}

export function passkeysAvailable() {
  return storeConfigured()
}

export async function listPasskeys(): Promise<StoredPasskey[]> {
  if (!storeConfigured()) return []
  const flat = (await command(['HGETALL', credentialsKey])) as string[] | null
  const list: StoredPasskey[] = []
  for (let index = 1; flat && index < flat.length; index += 2) {
    try {
      const item = JSON.parse(flat[index]) as StoredPasskey
      if (item && typeof item.id === 'string' && typeof item.publicKey === 'string') list.push(item)
    } catch {
      continue
    }
  }
  return list.sort((a, b) => a.at.localeCompare(b.at))
}

export async function getPasskey(id: string): Promise<StoredPasskey | null> {
  if (!storeConfigured() || id.length > 400) return null
  const raw = await command(['HGET', credentialsKey, id])
  if (typeof raw !== 'string') return null
  try {
    return JSON.parse(raw) as StoredPasskey
  } catch {
    return null
  }
}

export async function savePasskey(item: StoredPasskey) {
  await command(['HSET', credentialsKey, item.id, JSON.stringify(item)])
}

export async function removePasskey(id: unknown) {
  if (typeof id !== 'string' || id.length > 400) return false
  await command(['HDEL', credentialsKey, id])
  return true
}

export function newChallengeId() {
  return randomBytes(18).toString('base64url')
}

export async function storeChallenge(id: string, challenge: string) {
  await command(['SET', `pk_chal:${id}`, challenge, 'EX', '300'])
}

export async function takeChallenge(id: string | undefined) {
  if (!id || id.length > 60) return null
  const raw = await command(['GET', `pk_chal:${id}`])
  await command(['DEL', `pk_chal:${id}`])
  return typeof raw === 'string' ? raw : null
}

export function describeDevice(agent: string | undefined) {
  const text = agent ?? ''
  const device = /iPhone/i.test(text) ? 'iPhone' : /iPad/i.test(text) ? 'iPad' : /Android/i.test(text) ? 'Android' : /Macintosh/i.test(text) ? 'Mac' : /Windows/i.test(text) ? 'Windows' : 'Устройство'
  return `${device}, ${new Date().toLocaleDateString('ru-RU', { timeZone: 'Asia/Jerusalem' })}`
}
