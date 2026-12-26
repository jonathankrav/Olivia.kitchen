import { useState } from 'react'
import { createPersonalList, removeOrder, updateOrder } from '@/lib/orders'
import type { Order } from '@/lib/orders-types'

type Call<T> = (options: { data: Record<string, unknown> }) => Promise<T>

function dayOf(value: string) {
  return new Date(value).toLocaleDateString('ru-RU', { timeZone: 'Asia/Jerusalem' })
}

export function PersonalLists({ initial }: { initial: Order[] | null }) {
  const [lists, setLists] = useState(initial ?? [])
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(null)
  const active = lists.filter(list => !list.shopping?.finished)
  const finished = lists.filter(list => list.shopping?.finished)

  async function create(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const result = await (createPersonalList as unknown as Call<{ order: Order | null }>)({ data: { name } }).catch(() => ({ order: null }))
    if (result.order) {
      window.location.href = `/shopping/${result.order.id}`
      return
    }
    setError('Список не создался. Проверьте интернет и попробуйте ещё раз.')
    setBusy(false)
  }

  async function rename(event: React.FormEvent) {
    event.preventDefault()
    const next = renaming?.name.replace(/\s+/g, ' ').trim()
    if (!renaming || !next) return
    setBusy(true)
    setError('')
    const result = await (updateOrder as unknown as Call<{ order: Order | null }>)({ data: { id: renaming.id, patch: { name: next } } }).catch(() => ({ order: null }))
    const saved = result.order
    if (saved) {
      setLists(current => current.map(list => (list.id === saved.id ? saved : list)))
      setRenaming(null)
    } else setError('Название не сохранилось. Проверьте интернет и попробуйте ещё раз.')
    setBusy(false)
  }

  async function remove(list: Order) {
    if (!window.confirm(`Удалить список «${list.name}» вместе с чеками и фото? Восстановить его будет нельзя.`)) return
    setBusy(true)
    setError('')
    const result = await (removeOrder as unknown as Call<{ ok: boolean }>)({ data: { id: list.id } }).catch(() => ({ ok: false }))
    if (result.ok) setLists(current => current.filter(item => item.id !== list.id))
    else setError('Список не удалился. Проверьте интернет и попробуйте ещё раз.')
    setBusy(false)
  }

  function card(list: Order) {
    const total = list.shopping?.extra?.length ?? 0
    const bought = list.shopping?.checked.length ?? 0
    return (
      <li key={list.id} className="app-card">
        <a className="app-card-main" href={`/shopping/${list.id}`}>
          <div className="app-card-top"><strong>{list.name}</strong><span className="app-go">Список →</span></div>
          <div className="app-card-meta">Создан {dayOf(list.createdAt)}</div>
          <div className="app-chips">
            {list.shopping?.finished
              ? <span className="chip ok">Закупка завершена{list.shopping.actual ? `, по чекам ${list.shopping.actual.replace('.', ',')} ₪` : ''}</span>
              : <span className="chip">{total === 0 ? 'Пока пустой' : `Куплено ${bought} из ${total}`}</span>}
          </div>
        </a>
        {renaming?.id === list.id ? (
          <form className="list-form" onSubmit={rename}>
            <input value={renaming.name} maxLength={200} required autoFocus enterKeyHint="done" aria-label={`Новое название: ${list.name}`} onChange={event => setRenaming({ id: list.id, name: event.target.value })} />
            <button type="submit" className="ord-save" disabled={busy}>Сохранить</button>
            <button type="button" className="ord-secondary" onClick={() => setRenaming(null)}>Отмена</button>
          </form>
        ) : (
          <div className="list-actions">
            <button type="button" className="ord-secondary" onClick={() => setRenaming({ id: list.id, name: list.name })} aria-label={`Переименовать: ${list.name}`}>Переименовать</button>
            <button type="button" className="list-delete" disabled={busy} onClick={() => void remove(list)} aria-label={`Удалить: ${list.name}`}>Удалить</button>
          </div>
        )}
      </li>
    )
  }

  return (
    <section className="app-block" aria-label="Личные списки">
      <h2>Личные списки</h2>
      {initial === null ? <p className="ord-warning">Не удалось загрузить личные списки. Обновите страницу.</p> : (
        <>
          <form className="list-form" onSubmit={create}>
            <input value={name} maxLength={200} enterKeyHint="done" placeholder="Название, например «Домой»" aria-label="Название нового списка" onChange={event => setName(event.target.value)} />
            <button type="submit" className="ord-save" disabled={busy}>Создать список</button>
          </form>
          {error && <p className="ord-warning" role="status">{error}</p>}
          {active.length > 0 && <ul className="app-cards">{active.map(card)}</ul>}
          {finished.length > 0 && (
            <details className="list-archive">
              <summary>Завершённые: {finished.length}</summary>
              <ul className="app-cards">{finished.map(card)}</ul>
            </details>
          )}
        </>
      )}
    </section>
  )
}
