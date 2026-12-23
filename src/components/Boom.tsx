import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { BoomPhoto } from '@/components/BoomPhoto'
import { BoomReceipts } from '@/components/BoomReceipts'
import { listBoomPhotosFn, setBoomPhotoFn, updateOrder } from '@/lib/orders'
import { formatEventDate, type Boom, type Order } from '@/lib/orders-types'
import { parseNumber } from '@/lib/dishes-types'
import { carryTagFn } from '@/lib/shops'
import { tagKey } from '@/lib/shops-types'

type Call<T> = (options: { data: Record<string, unknown> }) => Promise<T>

function quantity(value: string) {
  if (!value.trim()) return 1
  const match = /\d+(?:[.,]\d+)?/.exec(value)
  return match ? parseNumber(match[0]) ?? 1 : 1
}

function lineSum(item: Boom['items'][number]) {
  const price = parseNumber(item.price ?? '')
  return price === null ? null : price * quantity(item.qty)
}

function money(value: number) {
  return `${(Math.round(value * 100) / 100).toLocaleString('ru-RU', { maximumFractionDigits: 2 })} ₪`
}

function NameField({ name, onSave }: { name: string; onSave: (name: string) => void }) {
  const [value, setValue] = useState(name)

  function commit() {
    const next = value.replace(/\s+/g, ' ').trim()
    setValue(next || name)
    if (next && next !== name) onSave(next)
  }

  return <input className="boom-name" value={value} maxLength={200} enterKeyHint="done" aria-label={`Название: ${name}`} onChange={event => setValue(event.target.value)} onBlur={commit} onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }} />
}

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
  const [photos, setPhotos] = useState<string[]>([])
  const [removing, setRemoving] = useState(false)
  const [photoError, setPhotoError] = useState(false)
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

  async function loadPhotos() {
    setPhotoError(false)
    const result = await (listBoomPhotosFn as unknown as Call<{ items: string[] | null }>)({ data: { id: order.id } }).catch(() => ({ items: null }))
    if (!alive.current) return
    if (result.items) setPhotos(result.items)
    else setPhotoError(true)
  }

  useEffect(() => {
    void loadPhotos()
  }, [])

  function toggle(id: string) {
    const current = latest.current
    change({ ...current, checked: current.checked.includes(id) ? current.checked.filter(item => item !== id) : [...current.checked, id] })
  }

  function edit(id: string, patch: { name?: string; qty?: string; price?: string }) {
    const current = latest.current
    change({ ...current, items: current.items.map(item => item.id === id ? { ...item, ...patch } : item) })
  }

  function rename(id: string, before: string, name: string) {
    edit(id, { name })
    void (carryTagFn as unknown as Call<unknown>)({ data: { from: tagKey(before, true), to: tagKey(name, true) } }).catch(() => null)
  }

  function removeItem(id: string, itemName: string) {
    if (!window.confirm(`Удалить из списка: ${itemName}?`)) return
    const current = latest.current
    change({ ...current, items: current.items.filter(item => item.id !== id), checked: current.checked.filter(item => item !== id) })
    void (setBoomPhotoFn as unknown as Call<{ ok: boolean }>)({ data: { id: order.id, item: id, image: null } }).catch(() => null)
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

  const total = boom.items.reduce((sum, item) => sum + (lineSum(item) ?? 0), 0)
  const receipts = boom.receipts ?? (boom.total ? [boom.total] : [''])
  const receiptsTotal = receipts.reduce((sum, entry) => sum + (parseNumber(entry) ?? 0), 0)

  function setReceipts(list: string[]) {
    change({ ...latest.current, receipts: list })
  }

  return (
    <main className="ord-page shop-page boom-page" dir="ltr" lang="ru">
      <header className="ord-top">
        <h1>Закупка Boom</h1>
        <div className="ord-top-actions"><Link to="/orders" className="ord-link">К заявкам</Link></div>
      </header>
      <section className="shop-head"><strong>{title}</strong></section>
      {photoError && <p className="ord-warning">Не удалось загрузить фото. <button type="button" className="ord-secondary" onClick={() => void loadPhotos()}>Повторить</button></p>}
      {boom.items.length === 0 ? <p className="ord-empty">Список пуст.</p> : (
        <ul className="shop-list">
          {boom.items.map(item => {
            const checked = boom.checked.includes(item.id)
            const sum = lineSum(item)
            return (
              <li key={item.id} className={checked ? 'done' : ''}>
                <div className="boom-top">
                <label>
                  <input type="checkbox" checked={checked} onChange={() => toggle(item.id)} />
                  <span className="shop-name"><b>{item.name}</b></span>
                </label>
                <BoomPhoto orderId={order.id} itemId={item.id} name={item.name} stored={photos.includes(item.id)} />
                </div>
                <div className="boom-line">
                  <span>Кол-во</span>
                  <input inputMode="decimal" maxLength={40} value={item.qty.replace(/\s*шт\.?$/, '')} placeholder="1" aria-label={`Количество: ${item.name}`} onChange={event => edit(item.id, { qty: event.target.value })} />
                  <span>× ₪/шт</span>
                  <input inputMode="decimal" maxLength={20} value={item.price ?? ''} placeholder="₪" aria-label={`Цена за штуку, ₪: ${item.name}`} onChange={event => edit(item.id, { price: event.target.value })} />
                  <strong>{sum === null ? '' : `= ${money(sum)}`}</strong>
                </div>
                {removing && <NameField name={item.name} onSave={name => rename(item.id, item.name, name)} />}
                {removing && <button type="button" className="ord-secondary boom-remove" onClick={() => removeItem(item.id, item.name)}>Удалить из списка</button>}
              </li>
            )
          })}
        </ul>
      )}
      <form className="boom-add" onSubmit={add}>
        <input value={name} maxLength={200} onChange={event => setName(event.target.value)} placeholder="Добавить в список" aria-label="Что добавить" />
        <input value={qty} maxLength={40} inputMode="decimal" onChange={event => setQty(event.target.value)} placeholder="Кол-во" aria-label="Количество" />
        <button type="submit" className="ord-secondary">Добавить</button>
      </form>
      {boom.items.length > 0 && <button type="button" className="boom-toggle" aria-pressed={removing} onClick={() => setRemoving(!removing)}>{removing ? 'Готово' : 'Переименовать или удалить позиции'}</button>}
      <BoomReceipts orderId={order.id} stored={photos.filter(id => id.startsWith('receipt-'))} />
      <section className="shop-total" aria-label="Итого">
        <div className="shop-total-row"><span>Куплено</span><strong>{bought} из {boom.items.length}</strong></div>
        <div className="shop-total-row"><span>Общая сумма</span><strong>{money(total)}</strong></div>
        <div className="boom-receipts-sum">
          {receipts.map((value, index) => (
            <label className="shop-total-row" key={index}>
              <span>Чек {index + 1}, ₪</span>
              <input inputMode="decimal" maxLength={20} value={value} placeholder="₪" onChange={event => setReceipts(receipts.map((entry, position) => (position === index ? event.target.value : entry)))} />
              {receipts.length > 1 && <button type="button" className="ord-secondary boom-receipt-del" aria-label={`Убрать чек ${index + 1}`} onClick={() => setReceipts(receipts.filter((_, position) => position !== index))}>×</button>}
            </label>
          ))}
        </div>
        <button type="button" className="ord-secondary" onClick={() => setReceipts([...receipts, ''])}>+ Ещё чек</button>
        <div className="shop-total-row"><span>Сумма по чекам</span><strong>{money(receiptsTotal)}</strong></div>
        <span className="ord-state" role="status">{state === 'saving' ? 'Сохраняю…' : state === 'saved' ? 'Сохранено' : state === 'error' ? 'Нет связи, отметки ещё не сохранены. Не закрывайте страницу, пробую снова.' : ''}</span>
      </section>
    </main>
  )
}
