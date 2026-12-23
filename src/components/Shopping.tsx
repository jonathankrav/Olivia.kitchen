import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { updateOrder } from '@/lib/orders'
import { formatEventDate, type Order, type Shopping } from '@/lib/orders-types'
import { parseNumber, type Recipe } from '@/lib/dishes-types'
import { buildShoppingList, displayQty } from '@/lib/shopping-calc'
import { carryTagFn, classifyFn, saveTagFn } from '@/lib/shops'
import { itemKinds, kindLabels, storeOf, tagKey, type ItemKind, type ItemTag, type ShopSettings } from '@/lib/shops-types'

type Call<T> = (options: { data: Record<string, unknown> }) => Promise<T>

function money(value: number) {
  return `${(Math.round(value * 100) / 100).toLocaleString('ru-RU', { maximumFractionDigits: 2 })} ₪`
}

type Item = { key: string; source: 'recipe' | 'extra' | 'boom'; id: string; name: string; note: string; qty: string; cost: number | null; tag: string }

type Pending = { shopping: Shopping | null; marks: Record<string, boolean>; names?: Record<string, string> }

function boomCost(item: { qty: string; price?: string }) {
  const price = parseNumber(item.price ?? '')
  if (price === null) return null
  const count = /\d+(?:[.,]\d+)?/.exec(item.qty)
  return price * (count ? parseNumber(count[0]) ?? 1 : 1)
}

function splitLine(line: string) {
  const match = /^(.+?)[\s,:–-]+(\d+(?:[.,]\d+)?\s*(?:кг|гр?|л|мл|шт|уп|бут|пач|бан)?\.?)$/i.exec(line)
  return match ? { name: match[1].trim(), qty: match[2].trim() } : { name: line, qty: '' }
}

type Props = { recipes: Record<string, Recipe>; settings: ShopSettings; tags: Record<string, ItemTag> }

export function ShoppingApp({ order, ...props }: Props & { order: Order | null }) {
  if (!order) {
    return (
      <main className="ord-page shop-page" dir="ltr" lang="ru">
        <header className="ord-top"><h1>Закупка</h1><div className="ord-top-actions"><Link to="/orders" className="ord-link">К заявкам</Link></div></header>
        <p className="ord-empty">Заявка не найдена.</p>
      </main>
    )
  }
  return <ShoppingList order={order} {...props} />
}

function ShoppingList({ order, recipes, settings, tags: storedTags }: Props & { order: Order }) {
  const list = useMemo(() => buildShoppingList(order, recipes), [order, recipes])
  const [saved, setSaved] = useState<Shopping>(order.shopping ?? { checked: [], actual: '', finished: false, estimate: null, finishedAt: null })
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'queued'>('idle')
  const [boomChecked, setBoomChecked] = useState<string[]>(order.boom?.checked ?? [])
  const [tags, setTags] = useState(storedTags)
  const [agent, setAgent] = useState<'idle' | 'working' | 'done' | 'error'>('idle')
  const [tagError, setTagError] = useState(false)
  const [kindFilter, setKindFilter] = useState<ItemKind | 'all'>('all')
  const [shopFilter, setShopFilter] = useState('all')
  const [draft, setDraft] = useState('')
  const [boomNames, setBoomNames] = useState<Record<string, string>>({})
  const [editing, setEditing] = useState<{ key: string; name: string } | null>(null)
  const latest = useRef(saved)
  const pending = useRef<Pending>({ shopping: null, marks: {} })
  const timer = useRef<number | null>(null)
  const busy = useRef(false)
  const alive = useRef(true)
  const asked = useRef(new Set<string>())

  const items = useMemo<Item[]>(() => [
    ...list.lines.map(line => {
      const name = saved.names?.[line.key] ?? line.name
      return { key: line.key, source: 'recipe' as const, id: line.key, name, note: line.dishes.join(', '), qty: displayQty(line), cost: line.cost, tag: tagKey(name) }
    }),
    ...(saved.extra ?? []).map(item => ({ key: `extra:${item.id}`, source: 'extra' as const, id: item.id, name: item.name, note: 'добавлено вручную', qty: item.qty, cost: null, tag: tagKey(item.name) })),
    ...(order.boom?.items ?? []).map(item => {
      const name = boomNames[item.id] ?? item.name
      return { key: `boom:${item.id}`, source: 'boom' as const, id: item.id, name, note: 'из списка Boom', qty: item.qty, cost: boomCost(item), tag: tagKey(name, true) }
    }),
  ], [list, saved.extra, saved.names, order.boom, boomNames])

  function tagOf(item: Item): ItemTag | null {
    return tags[item.tag] ?? (item.source === 'boom' ? { kind: 'dishware', by: 'ai', store: settings.shops.some(shop => shop.id === 'boom') ? 'boom' : null } : null)
  }

  function shopOf(item: Item) {
    return storeOf(tagOf(item), settings)
  }

  function isChecked(item: Item) {
    return item.source === 'boom' ? boomChecked.includes(item.id) : saved.checked.includes(item.key)
  }

  const estimate = list.lines.reduce((sum, line) => sum + (line.cost ?? 0), 0)
  const dishwareSum = items.reduce((sum, item) => sum + (item.source === 'boom' ? item.cost ?? 0 : 0), 0)
  const unpriced = list.lines.filter(line => line.unpriced).length
  const shownEstimate = saved.finished && saved.estimate !== null ? saved.estimate : estimate
  const actual = parseNumber(saved.actual)
  const byKind = items.filter(item => kindFilter === 'all' || tagOf(item)?.kind === kindFilter)
  const shown = byKind.filter(item => shopFilter === 'all' || shopOf(item) === shopFilter)

  const pendingKey = `shop-pending:${order.id}`

  function show(kind: ItemKind | 'all', shop: string) {
    setKindFilter(kind)
    setShopFilter(shop)
    try { window.localStorage.setItem(`shop-filter:${order.id}`, JSON.stringify({ kind, shop })) } catch { /* storage unavailable */ }
  }

  useEffect(() => {
    try {
      const last = JSON.parse(window.localStorage.getItem(`shop-filter:${order.id}`) ?? 'null') as { kind?: string; shop?: string } | null
      if (!last) return
      setKindFilter(itemKinds.find(kind => kind === last.kind) ?? 'all')
      setShopFilter(last.shop === '' || settings.shops.some(shop => shop.id === last.shop) ? String(last.shop) : 'all')
    } catch { /* storage unavailable */ }
  }, [])

  function hasPending() {
    return pending.current.shopping !== null || Object.keys(pending.current.marks).length > 0 || Object.keys(pending.current.names ?? {}).length > 0
  }

  function schedule(delay: number) {
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => void flush(), delay)
  }

  async function flush() {
    if (busy.current || !hasPending()) return
    busy.current = true
    const body = JSON.stringify(pending.current)
    const patch = { ...(pending.current.shopping ? { shopping: pending.current.shopping } : {}), ...(Object.keys(pending.current.marks).length > 0 ? { boomMarks: pending.current.marks } : {}), ...(Object.keys(pending.current.names ?? {}).length > 0 ? { boomNames: pending.current.names } : {}) }
    if (alive.current) setState('saving')
    const result = await (updateOrder as unknown as Call<{ order: Order | null }>)({ data: { id: order.id, patch } }).catch(() => ({ order: null }))
    busy.current = false
    const unchanged = JSON.stringify(pending.current) === body
    if (result.order && unchanged) {
      pending.current = { shopping: null, marks: {} }
      try { if (window.localStorage.getItem(pendingKey) === body) window.localStorage.removeItem(pendingKey) } catch { /* storage unavailable */ }
    }
    if (result.order && !unchanged) {
      void flush()
      return
    }
    if (!alive.current) return
    setState(result.order ? 'saved' : 'queued')
    if (!result.order) schedule(8000)
  }

  function queue(next: Partial<Pending>, delay: number) {
    pending.current = { shopping: next.shopping ?? pending.current.shopping, marks: { ...pending.current.marks, ...next.marks }, names: { ...pending.current.names, ...next.names } }
    try { window.localStorage.setItem(pendingKey, JSON.stringify(pending.current)) } catch { /* storage unavailable */ }
    setState('idle')
    schedule(delay)
  }

  useEffect(() => {
    alive.current = true
    try {
      const raw = window.localStorage.getItem(pendingKey)
      const stored = raw ? (JSON.parse(raw) as Pending | Shopping) : null
      if (stored) {
        const waiting: Pending = 'marks' in stored ? stored : { shopping: { ...stored, extra: stored.extra ?? saved.extra, names: stored.names ?? saved.names }, marks: {} }
        pending.current = waiting
        if (waiting.shopping) {
          latest.current = waiting.shopping
          setSaved(waiting.shopping)
        }
        setBoomNames(waiting.names ?? {})
        setBoomChecked(current => (order.boom?.items ?? []).map(item => item.id).filter(id => waiting.marks[id] ?? current.includes(id)))
        void flush()
      }
    } catch { /* storage unavailable */ }
    const online = () => void flush()
    window.addEventListener('online', online)
    return () => {
      alive.current = false
      window.removeEventListener('online', online)
      if (timer.current !== null) window.clearTimeout(timer.current)
      void flush()
    }
  }, [])

  function change(next: Shopping, immediate = false) {
    latest.current = next
    setSaved(next)
    queue({ shopping: next }, immediate ? 0 : 600)
  }

  function toggle(item: Item) {
    if (saved.finished) return
    if (item.source === 'boom') {
      const marked = !boomChecked.includes(item.id)
      setBoomChecked(current => (marked ? [...current, item.id] : current.filter(id => id !== item.id)))
      queue({ marks: { [item.id]: marked } }, 600)
      return
    }
    const current = latest.current
    change({ ...current, checked: current.checked.includes(item.key) ? current.checked.filter(key => key !== item.key) : [...current.checked, item.key] })
  }

  function add(event: React.FormEvent) {
    event.preventDefault()
    const lines = draft.split('\n').map(line => line.replace(/^[\s•*–-]+/, '').trim()).filter(Boolean)
    if (lines.length === 0) return
    const stamp = Date.now()
    const current = latest.current
    change({ ...current, extra: [...(current.extra ?? []), ...lines.map((line, index) => ({ id: `item-${stamp}-${index}`, ...splitLine(line) }))] })
    setDraft('')
    show('all', 'all')
  }

  async function carryTag(from: string, to: string) {
    const result = await (carryTagFn as unknown as Call<{ tag: ItemTag | null }>)({ data: { from, to } }).catch(() => ({ tag: null }))
    const tag = result.tag
    if (tag && alive.current) setTags(current => ({ ...current, [to]: tag }))
  }

  function rename(event: React.FormEvent, item: Item) {
    event.preventDefault()
    const name = (editing?.name ?? '').replace(/\s+/g, ' ').trim()
    if (!name) return
    setEditing(null)
    if (name === item.name) return
    const nextTag = tagKey(name, item.source === 'boom')
    const tag = tags[item.tag]
    if (nextTag !== item.tag && !tags[nextTag] && tag?.by === 'user') {
      setTags(current => ({ ...current, [nextTag]: tag }))
      void carryTag(item.tag, nextTag)
    }
    if (item.source === 'boom') {
      setBoomNames(current => ({ ...current, [item.id]: name }))
      queue({ names: { [item.id]: name } }, 0)
      return
    }
    const current = latest.current
    if (item.source === 'extra') change({ ...current, extra: (current.extra ?? []).map(entry => (entry.id === item.id ? { ...entry, name } : entry)) }, true)
    else change({ ...current, names: { ...current.names, [item.key]: name } }, true)
  }

  function removeExtra(item: Item) {
    if (!window.confirm(`Удалить из списка: ${item.name}?`)) return
    const current = latest.current
    change({ ...current, extra: (current.extra ?? []).filter(entry => entry.id !== item.id), checked: current.checked.filter(key => key !== item.key) })
  }

  async function sortItems(names: string[]) {
    setAgent('working')
    const result = await (classifyFn as unknown as Call<{ ok: boolean; tags: Record<string, ItemTag> }>)({ data: { names } }).catch(() => ({ ok: false, tags: {} }))
    if (!alive.current) return
    setTags(current => ({ ...current, ...result.tags }))
    setAgent(result.ok ? 'done' : 'error')
  }

  const unsorted = items.filter(item => item.source !== 'boom' && !tags[item.tag])
  const unsortedKey = unsorted.map(item => item.tag).join('|')

  useEffect(() => {
    const fresh = unsorted.filter(item => !asked.current.has(item.tag))
    if (fresh.length === 0 || !navigator.onLine) return
    fresh.forEach(item => asked.current.add(item.tag))
    void sortItems(fresh.map(item => item.name))
  }, [unsortedKey])

  async function setTag(item: Item, patch: Partial<ItemTag>) {
    const before = tags[item.tag]
    const next: ItemTag = { kind: 'food', by: 'user', store: null, ...tagOf(item), ...patch }
    setTagError(false)
    setTags(current => ({ ...current, [item.tag]: next }))
    const result = await (saveTagFn as unknown as Call<{ ok: boolean }>)({ data: { key: item.tag, tag: next } }).catch(() => ({ ok: false }))
    if (result.ok || !alive.current) return
    setTagError(true)
    setTags(current => {
      const copy = { ...current }
      if (before) copy[item.tag] = before
      else delete copy[item.tag]
      return copy
    })
  }

  function finish() {
    if (!window.confirm('Завершить закупку? Список уйдёт в архив заявки, а сумма и отклонение сохранятся в карточке.')) return
    change({ ...latest.current, finished: true, estimate: Math.round(estimate * 100) / 100, finishedAt: new Date().toISOString() }, true)
  }

  function reopen() {
    change({ ...latest.current, finished: false, finishedAt: null }, true)
  }

  const deviation = actual !== null ? actual - shownEstimate : null
  const title = `${order.name || 'Без имени'}${order.date ? `, ${formatEventDate(order.date)}` : ''}`
  const menuUsed = order.finalMenu ? 'окончательное меню' : 'предложенное меню'

  return (
    <main className="ord-page shop-page" dir="ltr" lang="ru">
      <header className="ord-top">
        <h1>Закупка</h1>
        <div className="ord-top-actions"><a href="/app/shopping" className="ord-link">К закупкам</a></div>
      </header>
      <section className="shop-head">
        <strong>{title}</strong>
        <span>Гостей: {list.guests ?? 'не указано'} ({order.confirmedGuests ? 'подтверждено' : 'из заявки'}). Список по: {menuUsed}.</span>
        {saved.finished && <span className="shop-archive">Закупка завершена{saved.finishedAt ? `, ${new Date(saved.finishedAt).toLocaleDateString('ru-RU', { timeZone: 'Asia/Jerusalem' })}` : ''}. Список в архиве, менять нельзя.</span>}
      </section>
      {list.guests === null && <p className="ord-warning">В заявке не указано число гостей, поэтому количества посчитать нельзя. Укажите «подтверждённое количество гостей» в заявке.</p>}
      {list.missing.length > 0 && (
        <details className="ord-warning shop-missing">
          <summary>Продукты посчитаны не для всех блюд, нет данных: {list.missing.length}</summary>
          {list.missing.map(item => `${item.dish} (${item.reason})`).join('; ')}. <a href="/dishes">Заполнить рецепты</a>
        </details>
      )}
      <nav className="shop-links" aria-label="Связанные страницы">
        {order.boom && <a className="ord-link" href={`/boom/${order.id}`}>Boom: фото, цены, чеки</a>}
        <a className="ord-link" href="/app/shops">Магазины</a>
      </nav>
      {items.length > 0 && (
        <>
          <div className="shop-filters" role="group" aria-label="Тип">
            {(['all', ...itemKinds] as const).map(kind => (
              <button key={kind} type="button" aria-pressed={kindFilter === kind} onClick={() => show(kind, 'all')}>{kind === 'all' ? 'Все' : kindLabels[kind]} {kind === 'all' ? items.length : items.filter(item => tagOf(item)?.kind === kind).length}</button>
            ))}
          </div>
          <div className="shop-filters" role="group" aria-label="Магазин">
            <button type="button" aria-pressed={shopFilter === 'all'} onClick={() => show(kindFilter, 'all')}>Все магазины</button>
            {[...settings.shops, { id: '', name: 'Без магазина' }].map(shop => {
              const count = byKind.filter(item => shopOf(item) === shop.id).length
              return count > 0 || shopFilter === shop.id ? <button key={shop.id} type="button" aria-pressed={shopFilter === shop.id} onClick={() => show(kindFilter, shop.id)}>{shop.name} {count}</button> : null
            })}
          </div>
          <p className="shop-agent" role="status">
            {agent === 'working' ? 'Агент разбирает список на продукты, овощи и посуду…' : agent === 'error' ? 'Агент разобрал не всё. Поставьте тип сами или повторите.' : agent === 'done' ? 'Агент разобрал список. Если ошибся, поправьте, он запомнит.' : ''}
            {agent === 'error' && unsorted.length > 0 && <button type="button" onClick={() => void sortItems(unsorted.map(item => item.name))}>Повторить</button>}
          </p>
          {tagError && <p className="ord-warning">Признак не сохранился, нет связи. Попробуйте ещё раз.</p>}
        </>
      )}
      {items.length === 0 ? <p className="ord-empty">Пока нечего закупать.</p> : shown.length === 0 ? <p className="ord-empty">Здесь пусто.</p> : (
        <ul className="shop-list">
          {shown.map(item => {
            const checked = isChecked(item)
            const tag = tagOf(item)
            return (
              <li key={item.key} className={checked ? 'done' : ''}>
                <label>
                  <input type="checkbox" checked={checked} disabled={saved.finished} onChange={() => toggle(item)} />
                  <span className="shop-name"><b>{item.name}</b><small>{item.note}</small></span>
                  <span className="shop-qty">{item.qty}</span>
                  <span className="shop-cost">{item.cost !== null ? money(item.cost) : item.source === 'extra' ? '' : 'нет цены'}</span>
                </label>
                <div className="shop-tags">
                  <select className={tag ? `kind-${tag.kind}` : ''} value={tag?.kind ?? ''} aria-label={`Тип: ${item.name}`} onChange={event => void setTag(item, { kind: event.target.value as ItemKind, by: 'user' })}>
                    {!tag && <option value="" disabled>Тип?</option>}
                    {itemKinds.map(kind => <option key={kind} value={kind}>{kindLabels[kind]}</option>)}
                  </select>
                  <select value={shopOf(item)} disabled={!tag} aria-label={`Магазин: ${item.name}`} onChange={event => void setTag(item, { store: item.source !== 'boom' && tag && event.target.value === storeOf({ ...tag, store: null }, settings) ? null : event.target.value })}>
                    <option value="">Без магазина</option>
                    {settings.shops.map(shop => <option key={shop.id} value={shop.id}>{shop.name}</option>)}
                  </select>
                  {!saved.finished && editing?.key !== item.key && <button type="button" className="shop-edit" onClick={() => setEditing({ key: item.key, name: item.name })} aria-label={`Изменить: ${item.name}`}>Изменить</button>}
                </div>
                {!saved.finished && editing?.key === item.key && (
                  <form className="shop-rename" onSubmit={event => rename(event, item)}>
                    <input value={editing.name} maxLength={200} required autoFocus enterKeyHint="done" aria-label={`Новое название: ${item.name}`} onChange={event => setEditing({ key: item.key, name: event.target.value })} />
                    <button type="submit" className="ord-save">Сохранить</button>
                    <button type="button" className="ord-secondary" onClick={() => setEditing(null)}>Отмена</button>
                    {item.source === 'extra' && <button type="button" className="shop-delete" onClick={() => removeExtra(item)} aria-label={`Удалить: ${item.name}`}>Удалить</button>}
                  </form>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {!saved.finished && (
        <form className="shop-add" onSubmit={add}>
          <textarea value={draft} rows={3} maxLength={6000} onChange={event => setDraft(event.target.value)} placeholder={'Добавить в список, каждый товар с новой строки:\nМолоко 2 л\nФольга 1 шт'} aria-label="Добавить в список" />
          <button type="submit" className="ord-secondary">Добавить и разобрать</button>
        </form>
      )}
      <section className="shop-sum" aria-label="Итого">
        <div className="shop-total-row"><span>Продукты, ориентировочно{unpriced > 0 && !saved.finished ? ` (без цены: ${unpriced})` : ''}</span><strong>{money(shownEstimate)}</strong></div>
        {order.boom && <div className="shop-total-row"><span>Посуда из списка Boom</span><strong>{money(dishwareSum)}</strong></div>}
        <label className="shop-total-row">
          <span>Продукты фактически, ₪</span>
          <input inputMode="decimal" value={saved.actual} disabled={saved.finished} onChange={event => change({ ...latest.current, actual: event.target.value })} placeholder="сколько заплатили" />
        </label>
        {deviation !== null && <div className="shop-total-row"><span>Отклонение от ориентира</span><strong className={deviation > 0 ? 'over' : 'under'}>{deviation > 0 ? '+' : ''}{money(deviation)}{shownEstimate > 0 ? ` (${deviation > 0 ? '+' : ''}${Math.round((deviation / shownEstimate) * 1000) / 10}%)` : ''}</strong></div>}
        <div className="shop-actions">
          {saved.finished
            ? <button type="button" className="ord-secondary" onClick={reopen}>Вернуть в работу</button>
            : <button type="button" className="ord-save" onClick={finish} disabled={items.length === 0}>Завершить закупку</button>}
        </div>
      </section>
      {items.length > 0 && (
        <div className="shop-bar">
          <span>Куплено{shown.length < items.length ? ' в этом списке' : ''}</span>
          <small role="status">{state === 'saving' ? 'Сохраняю…' : state === 'saved' ? 'Сохранено' : state === 'queued' ? 'Нет сети, сохранено на телефоне' : ''}</small>
          <strong>{shown.filter(isChecked).length} из {shown.length}</strong>
        </div>
      )}
    </main>
  )
}
