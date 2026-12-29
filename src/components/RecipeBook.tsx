import { useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import { useRouter } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight, List } from 'lucide-react'
import { loginBook, loginBookDe, loginBookHe, logoutBook, logoutBookDe, logoutBookHe } from '@/lib/book'
import type { Book, Recipe } from '@/lib/book-types'

type Locale = 'ru' | 'de' | 'he'

const UI = {
  ru: {
    lang: 'ru', login: loginBook, logout: logoutBook,
    heading: 'Книга рецептов', intro: 'Эта книга личная. Введите пароль.', password: 'Пароль', wrong: 'Пароль не подошёл. Попробуйте ещё раз.', checking: 'Проверяю…', open: 'Открыть книгу',
    cover: 'Мои рецепты, нарисованные и записанные от руки.', empty: 'Здесь появятся первые рецепты.', openContents: 'Открыть оглавление', contents: 'Оглавление',
    ingredients: 'Ингредиенты', steps: 'Приготовление', artLabel: 'Рисунок из книги рецептов', pages: 'Страницы книги', back: 'Назад', next: 'Дальше', leave: 'Выйти',
  },
  de: {
    lang: 'de', login: loginBookDe, logout: logoutBookDe,
    heading: 'Rezeptbuch', intro: 'Dieses Buch ist privat. Bitte Passwort eingeben.', password: 'Passwort', wrong: 'Falsches Passwort. Bitte noch einmal versuchen.', checking: 'Prüfe …', open: 'Buch öffnen',
    cover: 'Meine Rezepte, von Hand aufgeschrieben.', empty: 'Hier erscheinen die ersten Rezepte.', openContents: 'Inhaltsverzeichnis öffnen', contents: 'Inhaltsverzeichnis',
    ingredients: 'Zutaten', steps: 'Zubereitung', artLabel: 'Zeichnung aus dem Rezeptbuch', pages: 'Buchseiten', back: 'Zurück', next: 'Weiter', leave: 'Abmelden',
  },
  he: {
    lang: 'he', login: loginBookHe, logout: logoutBookHe,
    heading: 'ספר מתכונים', intro: 'הספר הזה אישי. יש להזין סיסמה.', password: 'סיסמה', wrong: 'הסיסמה לא מתאימה. נסו שוב.', checking: 'בודקת…', open: 'לפתוח את הספר',
    cover: 'המתכונים שלי, כתובים ומצוירים ביד.', empty: 'כאן יופיעו המתכונים הראשונים.', openContents: 'לפתוח תוכן עניינים', contents: 'תוכן עניינים',
    ingredients: 'מצרכים', steps: 'הכנה', artLabel: 'ציור מספר המתכונים', pages: 'עמודי הספר', back: 'הקודם', next: 'הבא', leave: 'יציאה',
  },
} as const

export function BookLogin({ locale = 'ru' }: { locale?: Locale }) {
  const t = UI[locale]
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(false)
    const result = await (t.login as unknown as (options: { data: { password: string } }) => Promise<{ ok: boolean }>)({ data: { password } })
    setBusy(false)
    if (result.ok) await router.invalidate()
    else setError(true)
  }

  return (
    <main className="book-login" dir="ltr" lang={t.lang}>
      <form className="book-login-card" onSubmit={submit}>
        <p className="book-login-mark">Olivia’s Kitchen</p>
        <h1>{t.heading}</h1>
        <p>{t.intro}</p>
        <input type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} aria-label={t.password} required autoFocus />
        {error && <p className="book-login-error" role="alert">{t.wrong}</p>}
        <button type="submit" disabled={busy}>{busy ? t.checking : t.open}</button>
      </form>
    </main>
  )
}

function Illustration({ svg, label }: { svg: string; label?: string }) {
  return <div className="book-art" role={label ? 'img' : undefined} aria-label={label} dangerouslySetInnerHTML={{ __html: svg }} />
}

function RecipeText({ recipe, headings, t }: { recipe: Recipe; headings?: boolean; t: (typeof UI)[Locale] }) {
  const pieces = recipe.art?.pieces
  return (
    <>
      {recipe.subtitle && <p className="book-subtitle">{recipe.subtitle}</p>}
      {recipe.meta && recipe.meta.length > 0 && <p className="book-meta">{recipe.meta.join(' · ')}</p>}
      {headings && <h3 className="book-section">{recipe.listTitle ?? t.ingredients}</h3>}
      {pieces?.bl && <img className="m-art m-art-bl" src={pieces.bl.src} alt="" />}
      {recipe.ingredients.map((group, index) => (
        <div className="book-group" key={index}>
          {group.title && <h3>{group.title}</h3>}
          <ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
      ))}
      {headings && recipe.steps.length > 0 && <h3 className="book-section book-section-steps">{t.steps}</h3>}
      {recipe.steps.length > 0 && <ol className="book-steps">{recipe.steps.map(step => <li key={step}>{step}</li>)}</ol>}
      {recipe.note && <p className="book-note">{recipe.note}</p>}
      {pieces?.dish && (
        <div className="m-art m-art-end">
          <img className="m-art-dish" src={pieces.dish.src} alt="" />
          {pieces.br && <img className="m-art-br" src={pieces.br.src} alt="" />}
        </div>
      )}
    </>
  )
}

function RecipePages({ recipe, t, rtl = false }: { recipe: Recipe; t: (typeof UI)[Locale]; rtl?: boolean }) {
  if (recipe.spread) {
    const ingredients = recipe.ingredients
    const leftImage = rtl ? recipe.spread.right : recipe.spread.left
    const rightImage = rtl ? recipe.spread.left : recipe.spread.right
    return (
      <>
        <section className="book-sketch book-sketch-left" aria-label={recipe.title}>
          <img src={leftImage} alt={recipe.title} />
          {!recipe.spreadFull && (<div className="book-sketch-text book-sketch-ing">
            <h3>{recipe.listTitle ?? t.ingredients}</h3>
            {ingredients.map((group, index) => (
              <div key={index}>
                {group.title && <h3>{group.title}</h3>}
                <ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>)}
        </section>
        <section className="book-sketch book-sketch-right">
          <img src={rightImage} alt="" />
          {!recipe.spreadFull && (<div className="book-sketch-text book-sketch-steps">
            {recipe.subtitle && <p>{recipe.subtitle}</p>}
            <h3>{t.steps}</h3>
            <ol>{recipe.steps.map(step => <li key={step}>{step}</li>)}</ol>
          </div>)}
        </section>
      </>
    )
  }
  if (recipe.art) {
    const { ratio, pieces } = recipe.art
    return (
      <>
        <section className="book-page book-page-text">
          <div className="m-head">
            {pieces.top && <img className="m-art m-art-top" src={pieces.top.src} alt="" />}
            <h2 className="book-title">{recipe.title}</h2>
          </div>
          <RecipeText recipe={recipe} headings t={t} />
        </section>
        <section className="book-page book-page-art">
          <div className="book-art-stage" role="img" aria-label={recipe.title} style={{ aspectRatio: String(ratio) } as CSSProperties}>
            {Object.entries(pieces).map(([name, piece]) => (
              <img key={name} src={piece.src} alt="" style={{ left: `${piece.x * 100}%`, top: `${piece.y * 100}%`, width: `${piece.w * 100}%` }} />
            ))}
          </div>
        </section>
      </>
    )
  }
  return (
    <>
      <section className="book-page book-page-left">
        <h2 className="book-title">{recipe.title}</h2>
        <RecipeText recipe={recipe} t={t} />
      </section>
      <section className="book-page book-page-right">
        {recipe.illustration && <Illustration svg={recipe.illustration} label={recipe.title} />}
        {recipe.illustration && recipe.caption && <p className="book-caption">{recipe.caption}</p>}
      </section>
    </>
  )
}

export function RecipeBook({ book, locale = 'ru' }: { book: Book; locale?: Locale }) {
  const t = UI[locale]
  const rtl = locale === 'he'
  const router = useRouter()
  const [page, setPage] = useState(0)
  const hasRecipes = book.recipes.length > 0
  const last = hasRecipes ? book.recipes.length + 1 : 0
  const recipe = page >= 2 ? book.recipes[page - 2] : undefined
  const firstDish = book.recipes[0]?.art?.pieces.dish?.src
  const coverArt = book.cover || book.recipes[0]?.illustration || (firstDish ? `<img src="${firstDish}" alt="">` : '')

  async function leave() {
    await (t.logout as unknown as () => Promise<unknown>)()
    await router.invalidate()
  }

  return (
    <main className="book-shell" dir="ltr" lang={t.lang}>
      <div className="book">
        <div className={`book-spread${recipe?.spread || (page === 0 && book.coverSpread) || (page === 1 && book.contentsSpread) ? ' book-spread-sketch' : ''}`} key={page}>
          {page === 0 && book.coverSpread && (
            <>
              <section className="book-sketch book-sketch-left"><img src={book.coverSpread.left} alt={book.title} /></section>
              <section className="book-sketch book-sketch-right"><img src={book.coverSpread.right} alt="" /></section>
            </>
          )}
          {page === 0 && !book.coverSpread && (
            <>
              <section className="book-page book-page-left book-cover-text">
                <p className="book-kicker">{book.subtitle}</p>
                <h1 className="book-title book-title-big">{book.title}</h1>
                <p className="book-hand">{hasRecipes ? t.cover : t.empty}</p>
                {hasRecipes && <button className="book-open" onClick={() => setPage(1)}>{t.openContents}</button>}
              </section>
              <section className="book-page book-page-right">{coverArt && <Illustration svg={coverArt} label={t.artLabel} />}</section>
            </>
          )}
          {page === 1 && book.contentsSpread && (
            <>
              <section className="book-sketch book-sketch-left">
                <img src={rtl ? book.contentsSpread.right : book.contentsSpread.left} alt={t.contents} />
                {(rtl ? book.recipes.slice(11) : book.recipes.slice(0, 11)).map((item, index) => (
                  <button key={item.id} className="book-contents-link" aria-label={item.title} onClick={() => setPage(index + (rtl ? 13 : 2))} style={{ top: `${17.2 + index * 4.55}%` }} />
                ))}
              </section>
              <section className="book-sketch book-sketch-right">
                <img src={rtl ? book.contentsSpread.left : book.contentsSpread.right} alt="" />
                {(rtl ? book.recipes.slice(0, 11) : book.recipes.slice(11)).map((item, index) => (
                  <button key={item.id} className="book-contents-link" aria-label={item.title} onClick={() => setPage(index + (rtl ? 2 : 13))} style={{ top: `${17.2 + index * 4.55}%` }} />
                ))}
              </section>
            </>
          )}
          {page === 1 && !book.contentsSpread && (
            <>
              <section className="book-page book-page-left">
                <h2 className="book-title">{t.contents}</h2>
                <ol className="book-contents">
                  {book.recipes.map((item, index) => (
                    <li key={item.id}><button onClick={() => setPage(index + 2)}><span>{item.title}</span><span>{index + 1}</span></button></li>
                  ))}
                </ol>
              </section>
              <section className="book-page book-page-right">{coverArt && <Illustration svg={coverArt} label={t.artLabel} />}</section>
            </>
          )}
          {recipe && <RecipePages recipe={recipe} t={t} rtl={rtl} />}
        </div>
        <nav className="book-nav" aria-label={t.pages} dir={rtl ? 'rtl' : 'ltr'}>
          <button onClick={() => setPage(page - 1)} disabled={page === 0} aria-label={t.back}>{rtl ? <ChevronRight /> : <ChevronLeft />}</button>
          <button onClick={() => setPage(1)} disabled={!hasRecipes} aria-label={t.contents}><List /></button>
          <button onClick={() => setPage(page + 1)} disabled={page >= last} aria-label={t.next}>{rtl ? <ChevronLeft /> : <ChevronRight />}</button>
          <button className="book-leave" onClick={leave}>{t.leave}</button>
        </nav>
      </div>
    </main>
  )
}
