import { createServerFn } from '@tanstack/react-start'
import { deleteCookie, getCookie, getRequestHeader, setCookie } from '@tanstack/react-start/server'

type Input = { data?: Record<string, unknown> }

async function authorised() {
  const auth = await import('@/server/orders-auth')
  return auth.sessionValid(getCookie(auth.ordersCookieName))
}

async function party() {
  const store = await import('@/server/passkeys')
  return { store, rp: store.relyingParty(getRequestHeader('host')) }
}

function rememberChallenge(store: typeof import('@/server/passkeys'), id: string) {
  setCookie(store.challengeCookie, id, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 300, path: '/' })
}

export type PasskeyInfo = { id: string; name: string; at: string }

export const listPasskeysFn = createServerFn({ method: 'POST' }).handler(async (): Promise<{ ok: boolean; keys: PasskeyInfo[]; supported: boolean }> => {
  if (!(await authorised())) return { ok: false, keys: [], supported: false }
  const { store, rp } = await party()
  try {
    const keys = (await store.listPasskeys()).map(item => ({ id: item.id, name: item.name, at: item.at }))
    return { ok: true, keys, supported: Boolean(rp) }
  } catch {
    return { ok: false, keys: [], supported: false }
  }
})

export const passkeyRegisterOptions = createServerFn({ method: 'POST' }).handler(async (): Promise<{ options: unknown | null }> => {
  if (!(await authorised())) return { options: null }
  const { store, rp } = await party()
  if (!rp) return { options: null }
  try {
    const { generateRegistrationOptions } = await import('@simplewebauthn/server')
    const existing = await store.listPasskeys()
    const options = await generateRegistrationOptions({
      rpName: 'Olivia’s Kitchen',
      rpID: rp.rpID,
      userName: 'olivia-kitchen',
      userDisplayName: 'Olivia’s Kitchen',
      userID: new TextEncoder().encode('olivia-kitchen-team'),
      attestationType: 'none',
      excludeCredentials: existing.map(item => ({ id: item.id, transports: item.transports as never })),
      authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
    })
    const id = store.newChallengeId()
    await store.storeChallenge(id, options.challenge)
    rememberChallenge(store, id)
    return { options }
  } catch {
    return { options: null }
  }
})

export const passkeyRegisterVerify = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ ok: boolean }> => {
  if (!(await authorised())) return { ok: false }
  const { store, rp } = await party()
  if (!rp) return { ok: false }
  try {
    const { verifyRegistrationResponse } = await import('@simplewebauthn/server')
    const challenge = await store.takeChallenge(getCookie(store.challengeCookie))
    deleteCookie(store.challengeCookie, { path: '/' })
    if (!challenge) return { ok: false }
    const result = await verifyRegistrationResponse({
      response: (context as unknown as Input).data?.response as never,
      expectedChallenge: challenge,
      expectedOrigin: rp.origin,
      expectedRPID: rp.rpID,
      requireUserVerification: true,
    })
    if (!result.verified || !result.registrationInfo) return { ok: false }
    const credential = result.registrationInfo.credential
    await store.savePasskey({
      id: credential.id,
      publicKey: Buffer.from(credential.publicKey).toString('base64url'),
      counter: credential.counter,
      transports: (credential.transports ?? []) as string[],
      name: store.describeDevice(getRequestHeader('user-agent')),
      at: new Date().toISOString(),
    })
    return { ok: true }
  } catch {
    return { ok: false }
  }
})

export const passkeyRemoveFn = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ ok: boolean }> => {
  if (!(await authorised())) return { ok: false }
  const store = await import('@/server/passkeys')
  try {
    return { ok: await store.removePasskey((context as unknown as Input).data?.id) }
  } catch {
    return { ok: false }
  }
})

export const passkeyLoginOptions = createServerFn({ method: 'POST' }).handler(async (): Promise<{ options: unknown | null }> => {
  const { store, rp } = await party()
  if (!rp) return { options: null }
  try {
    if ((await store.listPasskeys()).length === 0) return { options: null }
    const { generateAuthenticationOptions } = await import('@simplewebauthn/server')
    const options = await generateAuthenticationOptions({ rpID: rp.rpID, userVerification: 'required' })
    const id = store.newChallengeId()
    await store.storeChallenge(id, options.challenge)
    rememberChallenge(store, id)
    return { options }
  } catch {
    return { options: null }
  }
})

export const passkeyLoginVerify = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ ok: boolean }> => {
  const { store, rp } = await party()
  const fail = async () => {
    await new Promise(resolve => setTimeout(resolve, 800))
    return { ok: false }
  }
  if (!rp) return fail()
  try {
    const { verifyAuthenticationResponse } = await import('@simplewebauthn/server')
    const response = (context as unknown as Input).data?.response as { id?: unknown } | undefined
    const challenge = await store.takeChallenge(getCookie(store.challengeCookie))
    deleteCookie(store.challengeCookie, { path: '/' })
    if (!challenge || !response || typeof response.id !== 'string') return fail()
    const stored = await store.getPasskey(response.id)
    if (!stored) return fail()
    const result = await verifyAuthenticationResponse({
      response: response as never,
      expectedChallenge: challenge,
      expectedOrigin: rp.origin,
      expectedRPID: rp.rpID,
      credential: { id: stored.id, publicKey: new Uint8Array(Buffer.from(stored.publicKey, 'base64url')), counter: stored.counter, transports: stored.transports as never },
      requireUserVerification: true,
    })
    if (!result.verified) return fail()
    await store.savePasskey({ ...stored, counter: result.authenticationInfo.newCounter })
    const auth = await import('@/server/orders-auth')
    setCookie(auth.ordersCookieName, auth.sessionToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 60,
      path: '/',
    })
    return { ok: true }
  } catch {
    return fail()
  }
})
