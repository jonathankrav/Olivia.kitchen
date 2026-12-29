import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export const bookCookieName = 'ok_book'

function digest(value: string) {
  return createHash('sha256').update(value).digest()
}

function secrets() {
  return [process.env.RECIPE_BOOK_PASSWORD ?? '', process.env.RECIPE_BOOK_GUEST_PASSWORD ?? ''].filter(value => value !== '')
}

export function passwordMatches(input: unknown) {
  if (typeof input !== 'string' || input.length === 0 || input.length > 200) return false
  return secrets().some(expected => timingSafeEqual(digest(input), digest(expected)))
}

function tokenFor(secret: string) {
  return createHmac('sha256', secret).update('olivia-recipe-book-v1').digest('hex')
}

export function sessionToken(input?: unknown) {
  const list = secrets()
  const match = typeof input === 'string' ? list.find(expected => timingSafeEqual(digest(input), digest(expected))) : undefined
  return tokenFor(match ?? list[0] ?? '')
}

export function sessionValid(token: string | undefined) {
  if (!token || token.length !== 64) return false
  return secrets().some(secret => timingSafeEqual(Buffer.from(token), Buffer.from(tokenFor(secret))))
}

export function passwordMatchesGuest(input: unknown) {
  const expected = process.env.RECIPE_BOOK_GUEST_PASSWORD ?? ''
  if (!expected || typeof input !== 'string' || input.length === 0 || input.length > 200) return false
  return timingSafeEqual(digest(input), digest(expected))
}

export const bookCookieNameDe = 'ok_book_de'

function secretsDe() {
  return [process.env.RECIPE_BOOK_DE_PASSWORD ?? '', process.env.RECIPE_BOOK_PASSWORD ?? '', process.env.RECIPE_BOOK_DE_PASSWORD_2 ?? '', process.env.RECIPE_BOOK_GUEST_PASSWORD ?? ''].filter(value => value !== '')
}

export function passwordMatchesDe(input: unknown) {
  if (typeof input !== 'string' || input.length === 0 || input.length > 200) return false
  return secretsDe().some(expected => timingSafeEqual(digest(input), digest(expected)))
}

function tokenDe(secret: string) {
  return createHmac('sha256', secret).update('olivia-recipe-book-de-v1').digest('hex')
}

export function sessionTokenDe(input?: unknown) {
  const list = secretsDe()
  const match = typeof input === 'string' ? list.find(expected => timingSafeEqual(digest(input), digest(expected))) : undefined
  return tokenDe(match ?? list[0] ?? '')
}

export function sessionValidDe(token: string | undefined) {
  if (!token || token.length !== 64) return false
  return secretsDe().some(secret => timingSafeEqual(Buffer.from(token), Buffer.from(tokenDe(secret))))
}

export const bookCookieNameHe = 'ok_book_he'

function secretsHe() {
  return [process.env.RECIPE_BOOK_PASSWORD ?? '', process.env.RECIPE_BOOK_GUEST_PASSWORD ?? ''].filter(value => value !== '')
}

export function passwordMatchesHe(input: unknown) {
  if (typeof input !== 'string' || input.length === 0 || input.length > 200) return false
  return secretsHe().some(expected => timingSafeEqual(digest(input), digest(expected)))
}

function tokenHe(secret: string) {
  return createHmac('sha256', secret).update('olivia-recipe-book-he-v1').digest('hex')
}

export function sessionTokenHe(input?: unknown) {
  const list = secretsHe()
  const match = typeof input === 'string' ? list.find(expected => timingSafeEqual(digest(input), digest(expected))) : undefined
  return tokenHe(match ?? list[0] ?? '')
}

export function sessionValidHe(token: string | undefined) {
  if (!token || token.length !== 64) return false
  return secretsHe().some(secret => timingSafeEqual(Buffer.from(token), Buffer.from(tokenHe(secret))))
}
