import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export const bookCookieName = 'ok_book'

function secret() {
  return process.env.RECIPE_BOOK_PASSWORD ?? ''
}

function digest(value: string) {
  return createHash('sha256').update(value).digest()
}

export function passwordMatches(input: unknown) {
  const expected = secret()
  if (!expected || typeof input !== 'string' || input.length === 0 || input.length > 200) return false
  return timingSafeEqual(digest(input), digest(expected))
}

export function sessionToken() {
  return createHmac('sha256', secret()).update('olivia-recipe-book-v1').digest('hex')
}

export function sessionValid(token: string | undefined) {
  if (!secret() || !token || token.length !== 64) return false
  return timingSafeEqual(Buffer.from(token), Buffer.from(sessionToken()))
}

export const bookCookieNameDe = 'ok_book_de'

function secretDe() {
  return process.env.RECIPE_BOOK_DE_PASSWORD ?? ''
}

export function passwordMatchesDe(input: unknown) {
  const expected = secretDe()
  if (!expected || typeof input !== 'string' || input.length === 0 || input.length > 200) return false
  return timingSafeEqual(digest(input), digest(expected))
}

export function sessionTokenDe() {
  return createHmac('sha256', secretDe()).update('olivia-recipe-book-de-v1').digest('hex')
}

export function sessionValidDe(token: string | undefined) {
  if (!secretDe() || !token || token.length !== 64) return false
  return timingSafeEqual(Buffer.from(token), Buffer.from(sessionTokenDe()))
}
