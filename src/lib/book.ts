import { createServerFn } from '@tanstack/react-start'
import { deleteCookie, getCookie, setCookie } from '@tanstack/react-start/server'
import type { BookState } from '@/lib/book-types'

export const getBook = createServerFn({ method: 'GET' }).handler(async (): Promise<BookState> => {
  const auth = await import('@/server/book-auth')
  if (!auth.sessionValid(getCookie(auth.bookCookieName))) return { authed: false }
  const { book } = await import('@/server/book-data')
  return { authed: true, book }
})

export const loginBook = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ ok: boolean }> => {
  const auth = await import('@/server/book-auth')
  const input = (context as unknown as { data?: { password?: unknown } }).data
  if (!auth.passwordMatches(input?.password)) {
    await new Promise(resolve => setTimeout(resolve, 800))
    return { ok: false }
  }
  setCookie(auth.bookCookieName, auth.sessionToken(input?.password), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 60,
    path: '/',
  })
  return { ok: true }
})

export const logoutBook = createServerFn({ method: 'POST' }).handler(async (): Promise<{ ok: boolean }> => {
  const auth = await import('@/server/book-auth')
  deleteCookie(auth.bookCookieName, { path: '/' })
  return { ok: true }
})

export const getBookDe = createServerFn({ method: 'GET' }).handler(async (): Promise<BookState> => {
  const auth = await import('@/server/book-auth')
  if (!auth.sessionValidDe(getCookie(auth.bookCookieNameDe))) return { authed: false }
  const { bookDe } = await import('@/server/book-data-de')
  return { authed: true, book: bookDe }
})

export const loginBookDe = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ ok: boolean }> => {
  const auth = await import('@/server/book-auth')
  const input = (context as unknown as { data?: { password?: unknown } }).data
  if (!auth.passwordMatchesDe(input?.password)) {
    await new Promise(resolve => setTimeout(resolve, 800))
    return { ok: false }
  }
  setCookie(auth.bookCookieNameDe, auth.sessionTokenDe(input?.password), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 60,
    path: '/',
  })
  return { ok: true }
})

export const logoutBookDe = createServerFn({ method: 'POST' }).handler(async (): Promise<{ ok: boolean }> => {
  const auth = await import('@/server/book-auth')
  deleteCookie(auth.bookCookieNameDe, { path: '/' })
  return { ok: true }
})

export const getBookHe = createServerFn({ method: 'GET' }).handler(async (): Promise<BookState> => {
  const auth = await import('@/server/book-auth')
  if (!auth.sessionValidHe(getCookie(auth.bookCookieNameHe))) return { authed: false }
  const { bookHe } = await import('@/server/book-data-he')
  return { authed: true, book: bookHe }
})

export const loginBookHe = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ ok: boolean }> => {
  const auth = await import('@/server/book-auth')
  const input = (context as unknown as { data?: { password?: unknown } }).data
  if (!auth.passwordMatchesHe(input?.password)) {
    await new Promise(resolve => setTimeout(resolve, 800))
    return { ok: false }
  }
  setCookie(auth.bookCookieNameHe, auth.sessionTokenHe(input?.password), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 60,
    path: '/',
  })
  return { ok: true }
})

export const logoutBookHe = createServerFn({ method: 'POST' }).handler(async (): Promise<{ ok: boolean }> => {
  const auth = await import('@/server/book-auth')
  deleteCookie(auth.bookCookieNameHe, { path: '/' })
  return { ok: true }
})

export const getGuestAccess = createServerFn({ method: 'GET' }).handler(async (): Promise<{ authed: boolean }> => {
  const auth = await import('@/server/book-auth')
  const ok = auth.sessionValid(getCookie(auth.bookCookieName)) && auth.sessionValidDe(getCookie(auth.bookCookieNameDe)) && auth.sessionValidHe(getCookie(auth.bookCookieNameHe))
  return { authed: ok }
})

export const loginGuests = createServerFn({ method: 'POST' }).handler(async (context): Promise<{ ok: boolean }> => {
  const auth = await import('@/server/book-auth')
  const input = (context as unknown as { data?: { password?: unknown } }).data
  if (!auth.passwordMatchesGuest(input?.password)) {
    await new Promise(resolve => setTimeout(resolve, 800))
    return { ok: false }
  }
  const options = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, maxAge: 60 * 60 * 24 * 60, path: '/' }
  setCookie(auth.bookCookieName, auth.sessionToken(input?.password), options)
  setCookie(auth.bookCookieNameDe, auth.sessionTokenDe(input?.password), options)
  setCookie(auth.bookCookieNameHe, auth.sessionTokenHe(input?.password), options)
  return { ok: true }
})
