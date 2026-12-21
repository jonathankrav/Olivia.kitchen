import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { updateOrder } from '@/lib/orders'
import { formatEventDate, type Boom, type Order } from '@/lib/orders-types'
import { parseNumber } from '@/lib/dishes-types'

type Call<T> = (options: { data: Record<string, unknown> }) => Promise<T>

export function BoomApp({ order }: { order: Order | null }) {
  if (!order) {
    return (
      <main className="ord-page shop-page" dir="ltr" lang="ru">
        <header className="ord-top"><h1>Закупка Boom</h1><div className="ord-top-actions"><Link to="/orders" className="ord-link">К заявкам</Link></div></header>
        <p className="ord-empty">Заявка не найдена.</p>
      </main>
    )
  }
  return <BoomList order={order} />
}

function BoomList({ order }: { order: Order }) {
  const [boom, setBoom] = useState<Boom>(order.boom ?? { items: [], checked: [] })
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [name, setName] = useState('')
  const [qty, setQty] = useState('')
  const latest = useRef(boom)
  const timer = useRef<number | null>(null)
  const dirty = useRef(false)
  const busy = useRef(false)
  const alive = useRef(true)

  function schedule(delay: number) {
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => void persist(), delay)
  }

  async function persist() {
    if (busy.current || !dirty.current) return
    busy.current = true
    dirty.current = false
    setState('saving')
    const result = await (updateOrder as unknown as Call<{ order: Order | null }>)({ data: { id: order.id, patch: { boom: latest.current } } }).catch(() => ({ order: null }))
    busy.current = false
    if (!result.order) dirty.current = true
    if (!alive.current) {
      if (dirty.current && result.order) void persist()
      return
    }
    setState(result.order ? 'saved' : 'error')
    if (dirty.current) schedule(result.order ? 0 : 4000)
  }

  function change(next: Boom) {
    latest.current = next
    dirty.current = true
    setBoom(next)
    schedule(400)
  }

  useEffect(() => {
    alive.current = true
    const retry = () => void persist()
    window.addEventListener('online', retry)
    return () => {
      alive.current = false
      window.removeEventListener('online', retry)
      if (timer.current !== null) window.clearTimeout(timer.current)
      void persist()
    }
  }, [])

  function toggle(id: string) {
    const current = latest.current
    change({ ...current, checked: current.checked.includes(id) ? current.checked.filter(item => item !== id) : [...current.checked, id] })
  }

  function setPrice(id: string, price: string) {
    const current = latest.current
    change({ ...current, items: current.items.map(item => item.id === id ? { ...item, price } : item) })
  }

  function add(event: React.FormEvent) {
    event.preventDefault()
    if (!name.trim()) return
    const current = latest.current
    change({ ...current, items: [...current.items, { id: `item-${Date.now()}`, name: name.trim(), qty: qty.trim() }] })
    setName('')
    setQty('')
  }

  const title = `${order.name || 'Без имени'}${order.date ? `, ${formatEventDate(order.date)}` : ''}`
  const bought = boom.items.filter(item => boom.checked.includes(item.id)).length

  const priced = boom.items.reduce((sum, item) => sum + (parseNumber(item.price ?? '') ?? 0), 0)
  const pricedText = (Math.round(priced * 100) / 100).toLocaleString('ru-RU', { maximumFractionDigits: 2 })

  return (
    <main className="ord-page shop-page boom-page" dir="ltr" lang="ru">
      <header className="ord-top">
        <h1>Закупка Boom</h1>
        <div className="ord-top-actions"><Link to="/orders" className="ord-link">К заявкам</Link></div>
      </header>
      <section className="shop-head"><strong>{title}</strong></section>
      {boom.items.length === 0 ? <p className="ord-empty">Список пуст.</p> : (
        <>
        <div className="boom-columns" aria-hidden="true"><span>Товар</span><span>Цена, ₪</span></div>
        <ul className="shop-list">
          {boom.items.map(item => {
            const checked = boom.checked.includes(item.id)
            return (
              <li key={item.id} className={checked ? 'done' : ''}>
                <label>
                  <input type="checkbox" checked={checked} onChange={() => toggle(item.id)} />
                  <span className="shop-name"><b>{item.name}</b></span>
                  <span className="shop-qty">{item.qty}</span>
                </label>
                <input className="boom-price" inputMode="decimal" maxLength={20} value={item.price ?? ''} placeholder="₪" aria-label={`Цена, ₪: ${item.name}`} onChange={event => setPrice(item.id, event.target.value)} />
              </li>
            )
          })}
        </ul>
        </>
      )}
      <form className="boom-add" onSubmit={add}>
        <input value={name} maxLength={200} onChange={event => setName(event.target.value)} placeholder="Добавить в список" aria-label="Что добавить" />
        <input value={qty} maxLength={40} onChange={event => setQty(event.target.value)} placeholder="Кол-во" aria-label="Количество" />
        <button type="submit" className="ord-secondary">Добавить</button>
      </form>
      <section className="shop-total" aria-label="Итого">
        <div className="shop-total-row"><span>Куплено</span><strong>{bought} из {boom.items.length}</strong></div>
        <div className="shop-total-row"><span>По ценам в списке</span><strong>{pricedText} ₪</strong></div>
        <label className="shop-total-row">
          <span>Общая сумма, ₪</span>
          <input inputMode="decimal" maxLength={20} value={boom.total ?? ''} placeholder="по чеку" onChange={event => change({ ...latest.current, total: event.target.value })} />
        </label>
        <span className="ord-state" role="status">{state === 'saving' ? 'Сохраняю…' : state === 'saved' ? 'Сохранено' : state === 'error' ? 'Нет связи, отметки ещё не сохранены. Не закрывайте страницу, пробую снова.' : ''}</span>
      </section>
    </main>
  )
}
