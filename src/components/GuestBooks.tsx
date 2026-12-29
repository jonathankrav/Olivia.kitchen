import { useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { loginGuests } from '@/lib/book'

const books = [
  { href: '/kniga', title: 'Русский', note: 'Книга рецептов' },
  { href: '/kniga_germ', title: 'Deutsch', note: 'Rezeptbuch' },
  { href: '/kniga_heb', title: 'עברית', note: 'ספר מתכונים' },
]

export function GuestBooks({ authed }: { authed: boolean }) {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(false)
    const result = await (loginGuests as unknown as (options: { data: { password: string } }) => Promise<{ ok: boolean }>)({ data: { password } })
    setBusy(false)
    if (result.ok) await router.invalidate()
    else setError(true)
  }

  return (
    <main className="book-login" dir="ltr">
      {authed ? (
        <div className="book-login-card">
          <p className="book-login-mark">Olivia’s Kitchen</p>
          <h1>Recipe book · Книга рецептов · Rezeptbuch · ספר מתכונים</h1>
          <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>
            {books.map(book => (
              <a key={book.href} href={book.href} className="book-login-face" style={{ display: 'block', padding: '14px 12px', textDecoration: 'none', fontSize: 18, textAlign: 'center' }}>
                <strong>{book.title}</strong>
                <span style={{ display: 'block', fontSize: 13, opacity: 0.75, marginTop: 2 }}>{book.note}</span>
              </a>
            ))}
          </div>
        </div>
      ) : (
        <form className="book-login-card" onSubmit={submit}>
          <p className="book-login-mark">Olivia’s Kitchen</p>
          <h1>Recipe book · Книга рецептов · Rezeptbuch · ספר מתכונים</h1>
          <p>Password / Пароль / Passwort / סיסמה</p>
          <input type="password" autoComplete="off" value={password} onChange={event => setPassword(event.target.value)} aria-label="Password" required autoFocus />
          {error && <p className="book-login-error" role="alert">Wrong password</p>}
          <button type="submit" disabled={busy}>{busy ? '…' : 'Open'}</button>
        </form>
      )}
    </main>
  )
}
