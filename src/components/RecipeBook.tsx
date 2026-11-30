import { useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import { useRouter } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight, List } from 'lucide-react'
import { loginBook, logoutBook } from '@/lib/book'
import type { Book, Recipe } from '@/lib/book-types'

export function BookLogin() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(false)
    const result = await (loginBook as unknown as (options: { data: { password: string } }) => Promise<{ ok: boolean }>)({ data: { password } })
    setBusy(false)
    if (result.ok) await router.invalidate()
    else setError(true)
  }

  return (
    <main className="book-login" dir="ltr" lang="ru">
      <form className="book-login-card" onSubmit={submit}>
        <p className="book-login-mark">Olivia’s Kitchen</p>
        <h1>Книга рецептов</h1>
        <p>Эта книга личная. Введите пароль.</p>
        <input type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} aria-label="Пароль" required autoFocus />
        {error && <p className="book-login-error" role="alert">Пароль не подошёл. Попробуйте ещё раз.</p>}
        <button type="submit" disabled={busy}>{busy ? 'Проверяю…' : 'Открыть книгу'}</button>
      </form>
    </main>
  )
}

function Illustration({ svg, label }: { svg: string; label?: string }) {
  return <div className="book-art" role={label ? 'img' : undefined} aria-label={label} dangerouslySetInnerHTML={{ __html: svg }} />
}

function RecipeText({ recipe, headings }: { recipe: Recipe; headings?: boolean }) {
  const pieces = recipe.art?.pieces
  return (
    <>
      {recipe.subtitle && <p className="book-subtitle">{recipe.subtitle}</p>}
      {recipe.meta && recipe.meta.length > 0 && <p className="book-meta">{recipe.meta.join(' · ')}</p>}
      {headings && <h3 className="book-section">{recipe.listTitle ?? 'Ингредиенты'}</h3>}
      {pieces?.bl && <img className="m-art m-art-bl" src={pieces.bl.src} alt="" />}
      {recipe.ingredients.map((group, index) => (
        <div className="book-group" key={index}>
          {group.title && <h3>{group.title}</h3>}
          <ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
      ))}
      {headings && recipe.steps.length > 0 && <h3 className="book-section book-section-steps">Приготовление</h3>}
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

function RecipePages({ recipe }: { recipe: Recipe }) {
  if (recipe.spread) {
    const ingredients = recipe.ingredients
    return (
      <>
        <section className="book-sketch book-sketch-left" aria-label={recipe.title}>
          <img src={recipe.spread.left} alt={recipe.title} />
          <div className="book-sketch-text book-sketch-ing">
            <h3>{recipe.listTitle ?? 'Ингредиенты'}</h3>
            {ingredients.map((group, index) => (
              <div key={index}>
                {group.title && <h3>{group.title}</h3>}
                <ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>
        <section className="book-sketch book-sketch-right">
          <img src={recipe.spread.right} alt="" />
          <div className="book-sketch-text book-sketch-steps">
            {recipe.subtitle && <p>{recipe.subtitle}</p>}
            <h3>Приготовление</h3>
            <ol>{recipe.steps.map(step => <li key={step}>{step}</li>)}</ol>
          </div>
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
          <RecipeText recipe={recipe} headings />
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
        <RecipeText recipe={recipe} />
      </section>
      <section className="book-page book-page-right">
        {recipe.illustration && <Illustration svg={recipe.illustration} label={recipe.title} />}
        {recipe.illustration && recipe.caption && <p className="book-caption">{recipe.caption}</p>}
      </section>
    </>
  )
}

export function RecipeBook({ book }: { book: Book }) {
  const router = useRouter()
  const [page, setPage] = useState(0)
  const hasRecipes = book.recipes.length > 0
  const last = hasRecipes ? book.recipes.length + 1 : 0
  const recipe = page >= 2 ? book.recipes[page - 2] : undefined
  const firstDish = book.recipes[0]?.art?.pieces.dish?.src
  const coverArt = book.cover || book.recipes[0]?.illustration || (firstDish ? `<img src="${firstDish}" alt="">` : '')

  async function leave() {
    await (logoutBook as unknown as () => Promise<unknown>)()
    await router.invalidate()
  }

  return (
    <main className="book-shell" dir="ltr" lang="ru">
      <div className="book">
        <div className={`book-spread${recipe?.spread ? ' book-spread-sketch' : ''}`} key={page}>
          {page === 0 && (
            <>
              <section className="book-page book-page-left book-cover-text">
                <p className="book-kicker">{book.subtitle}</p>
                <h1 className="book-title book-title-big">{book.title}</h1>
                <p className="book-hand">{hasRecipes ? 'Мои рецепты, нарисованные и записанные от руки.' : 'Здесь появятся первые рецепты.'}</p>
                {hasRecipes && <button className="book-open" onClick={() => setPage(1)}>Открыть оглавление</button>}
              </section>
              <section className="book-page book-page-right">{coverArt && <Illustration svg={coverArt} label="Рисунок из книги рецептов" />}</section>
            </>
          )}
          {page === 1 && (
            <>
              <section className="book-page book-page-left">
                <h2 className="book-title">Оглавление</h2>
                <ol className="book-contents">
                  {book.recipes.map((item, index) => (
                    <li key={item.id}><button onClick={() => setPage(index + 2)}><span>{item.title}</span><span>{index + 1}</span></button></li>
                  ))}
                </ol>
              </section>
              <section className="book-page book-page-right">{coverArt && <Illustration svg={coverArt} label="Рисунок из книги рецептов" />}</section>
            </>
          )}
          {recipe && <RecipePages recipe={recipe} />}
        </div>
        <nav className="book-nav" aria-label="Страницы книги">
          <button onClick={() => setPage(page - 1)} disabled={page === 0} aria-label="Назад"><ChevronLeft /></button>
          <button onClick={() => setPage(1)} disabled={!hasRecipes} aria-label="Оглавление"><List /></button>
          <button onClick={() => setPage(page + 1)} disabled={page >= last} aria-label="Дальше"><ChevronRight /></button>
          <button className="book-leave" onClick={leave}>Выйти</button>
        </nav>
      </div>
    </main>
  )
}
