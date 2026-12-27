import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { BoomPhoto } from '@/components/BoomPhoto'
import { FinishCheck } from '@/components/FinishCheck'
import { NumberField } from '@/components/NumberField'
import { ShopReceipts } from '@/components/ShopReceipts'
import { listBoomPhotosFn, setBoomPhotoFn, updateOrder } from '@/lib/orders'
import { formatEventDate, type Order, type PostedCosts, type Receipt, type Shopping } from '@/lib/orders-types'
import { parseNumber, type Recipe } from '@/lib/dishes-types'
import { buildShoppingList, displayQty } from '@/lib/shopping-calc'
import { applyShopEdits, boomShop, emptyShopping, hasEdits, joinQty, mergeEdits, noEdits, priced, receiptName, receiptsOf, receiptsSum, splitQty, type ItemEdit, type ShopEdits } from '@/lib/shop-edits'
import { splitCosts } from '@/lib/cost-split'
import { carryTagFn, classifyFn, saveTagFn } from '@/lib/shops'
import { itemKinds, kindLabels, mainSide, sideOf, storeOf, tagKey, type ItemKind, type ItemTag, type ShopSettings } from '@/lib/shops-types'

type Call<T> = (options: { data: Record<string, unknown> }) => Promise<T>

function money(value: number) {
  return `${(Math.round(value * 100) / 100).toLocaleString('ru-RU', { maximumFractionDigits: 2 })} ₪`
}

type Item = { key: string; source: 'recipe' | 'extra' | 'boom'; photo: string; name: string; note: string; qty: string; price: string; cost: number | null; guess: boolean; tag: string }

function lineCost(qty: string, price: string | undefined) {
  const value = parseNumber(price ?? '')
  return value === null ? null : value * priced(qty).count
}

function photoId(key: string) {
  let a = 5381
  let b = 52711
  for (const char of key) {
    const code = char.codePointAt(0) ?? 0
    a = Math.imul(a, 33) ^ code
    b = Math.imul(b, 31) ^ code
  }
  return `r-${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}`
}

function receiptPrefix(shop: string) {
  return shop === boomShop ? 'receipt-' : `rcpt-${shop}--`
}

function splitLine(line: string) {
  const match = /^(.+?)[\s,:–-]+(\d+(?:[.,]\d+)?\s*(?:кг|гр?|л|мл|шт|уп|бут|пач|бан)?\.?)$/i.exec(line)
  return match ? { name: match[1].trim(), qty: match[2].trim() } : { name: line, qty: '' }
}

function readStored<T>(key: string): T | null {
  try { return JSON.parse(window.localStorage.getItem(key) ?? 'null') as T | null } catch { return null }
}

function writeStored(key: string, value: unknown) {
  try {
    if (value === null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, JSON.stringify(value))
  } catch { /* storage unavailable */ }
}

type OldPending = { shopping?: Shopping | null; marks?: Record<string, boolean>; names?: Record<string, string> }

function fromOldPending(old: OldPending): ShopEdits {
  const edits = noEdits()
  const put = (key: string, edit: ItemEdit) => { edits.items[key] = { ...edits.items[key], ...edit } }
  for (const key of old.shopping?.checked ?? []) put(key, { checked: true })
  for (const [key, name] of Object.entries(old.shopping?.names ?? {})) put(key, { name })
  for (const [id, checked] of Object.entries(old.marks ?? {})) put(`boom:${id}`, { checked })
  for (const [id, name] of Object.entries(old.names ?? {})) put(`boom:${id}`, { name })
  edits.added = old.shopping?.extra ?? []
  return edits
}

function PriceLine({ item, disabled, onEdit }: { item: Item; disabled: boolean; onEdit: (edit: ItemEdit) => void }) {
  const { number, unit } = splitQty(item.qty)
  const kept = useRef(unit)
  return (
    <div className="shop-line">
      <NumberField value={number} label={`Количество: ${item.name}`} placeholder="1" disabled={disabled} onFocus={() => { kept.current = unit }} onText={value => onEdit({ qty: joinQty(value, kept.current) })} />
      <span>{unit || 'шт'} ×</span>
      <NumberField value={item.price} label={`Цена, ₪ за ${priced(item.qty).per}: ${item.name}`} placeholder="₪" disabled={disabled} onText={value => onEdit({ price: value })} />
      <span>₪/{priced(item.qty).per}</span>
      <strong>{item.cost === null ? '' : `${item.guess ? '≈' : '='} ${money(item.cost)}`}</strong>
    </div>
  )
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

function ShoppingList({ order: loaded, recipes, settings, tags: storedTags }: Props & { order: Order }) {
  const [base, setBase] = useState(loaded)
  const [edits, setEdits] = useState<ShopEdits>(noEdits)
  const order = useMemo(() => applyShopEdits(base, edits), [base, edits])
  const saved = order.shopping ?? emptyShopping
  const boom = order.boom ?? null
  const list = useMemo(() => buildShoppingList(base, recipes), [base, recipes])
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'queued'>('idle')
  const [tags, setTags] = useState(storedTags)
  const [agent, setAgent] = useState<'idle' | 'working' | 'done' | 'error'>('idle')
  const [tagError, setTagError] = useState(false)
  const [kindFilter, setKindFilter] = useState<ItemKind | 'all'>('all')
  const [shopFilter, setShopFilter] = useState('all')
  const [draft, setDraft] = useState('')
  const [finishing, setFinishing] = useState(false)
  const [managing, setManaging] = useState(false)
  const [editing, setEditing] = useState<{ key: string; name: string; qty: string } | null>(null)
  const [photos, setPhotos] = useState<string[]>([])
  const [photoState, setPhotoState] = useState<'none' | 'ready' | 'error'>('none')
  const pending = useRef<ShopEdits>(noEdits())
  const timer = useRef<number | null>(null)
  const busy = useRef(false)
  const alive = useRef(true)
  const asked = useRef(new Set<string>())
  const wanted = useRef<Record<string, string>>({})

  const pendingKey = `shop-edits:${loaded.id}`
  const oldPendingKey = `shop-pending:${loaded.id}`
  const lastKey = `shop-last:${loaded.id}`
  const filterKey = `shop-filter:${loaded.id}`

  const items = useMemo<Item[]>(() => [
    ...list.lines.map(line => {
      const name = saved.names?.[line.key] ?? line.name
      const planned = displayQty(line).replace(/(\d)\s(?=\d{3})/g, '$1')
      const qty = saved.qtys?.[line.key] ?? planned
      const price = saved.prices?.[line.key] ?? ''
      const cost = lineCost(qty, price)
      const share = priced(planned).count > 0 ? priced(qty).count / priced(planned).count : 1
      return { key: line.key, source: 'recipe' as const, photo: photoId(line.key), name, note: line.dishes.join(', '), qty, price, cost: cost ?? (line.cost === null ? null : line.cost * share), guess: cost === null, tag: tagKey(name) }
    }),
    ...(saved.extra ?? []).map(item => ({ key: `extra:${item.id}`, source: 'extra' as const, photo: item.id, name: item.name, note: 'добавлено вручную', qty: item.qty, price: item.price ?? '', cost: lineCost(item.qty, item.price), guess: false, tag: tagKey(item.name) })),
    ...(boom?.items ?? []).map(item => ({ key: `boom:${item.id}`, source: 'boom' as const, photo: item.id, name: item.name, note: 'из списка Boom', qty: item.qty, price: item.price ?? '', cost: lineCost(item.qty, item.price), guess: false, tag: tagKey(item.name, true) })),
  ], [list, saved, boom])

  function tagOf(item: Item): ItemTag | null {
    return tags[item.tag] ?? (item.source === 'boom' ? { kind: 'dishware', by: 'ai', store: settings.shops.some(shop => shop.id === boomShop) ? boomShop : null } : null)
  }

  function shopOf(item: Item) {
    const tag = tagOf(item)
    return tag ? storeOf(tag, settings) : wanted.current[item.tag] ?? ''
  }

  function isChecked(item: Item) {
    return item.source === 'boom' ? Boolean(boom?.checked.includes(item.key.slice(5))) : saved.checked.includes(item.key)
  }

  const sumOf = (part: Item[]) => part.reduce((sum, item) => sum + (item.cost ?? 0), 0)
  const byKind = items.filter(item => kindFilter === 'all' || tagOf(item)?.kind === kindFilter)
  const shown = byKind.filter(item => shopFilter === 'all' || shopOf(item) === shopFilter)
  const inShop = shopFilter !== 'all'
  const shop = settings.shops.find(entry => entry.id === shopFilter) ?? null
  const shopReceipts = shop ? receiptsOf(order, shop.id) : []
  const receiptShops = [...new Set([...Object.keys(saved.receipts ?? {}), ...(boom ? [boomShop] : [])])]
  const receiptsTotal = receiptShops.reduce((sum, id) => sum + receiptsSum(receiptsOf(order, id)), 0)
  const plannedTotal = saved.finished && saved.estimate !== null ? saved.estimate : sumOf(items)
  const earlier = parseNumber(saved.actual)
  const actual = saved.finished ? earlier : receiptsTotal > 0 ? receiptsTotal : earlier
  const unpriced = items.filter(item => item.cost === null).length
  const shopRows = [
    ...settings.shops,
    { id: '', name: 'Без магазина' },
    ...receiptShops.filter(id => !settings.shops.some(entry => entry.id === id)).map(id => ({ id, name: 'Удалённый магазин' })),
  ].map(entry => ({ ...entry, items: items.filter(item => shopOf(item) === entry.id), receipts: entry.id ? receiptsSum(receiptsOf(order, entry.id)) : 0 })).filter(entry => entry.items.length > 0 || entry.receipts > 0)

  function show(kind: ItemKind | 'all', nextShop: string) {
    setKindFilter(kind)
    setShopFilter(nextShop)
    setEditing(null)
    setFinishing(false)
    writeStored(filterKey, { kind, shop: nextShop })
  }

  function schedule(delay: number) {
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => void flush(), delay)
  }

  async function flush() {
    if (busy.current || !hasEdits(pending.current)) return
    busy.current = true
    const body = JSON.stringify(pending.current)
    if (alive.current) setState('saving')
    const result = await (updateOrder as unknown as Call<{ order: Order | null }>)({ data: { id: loaded.id, patch: { shopEdits: JSON.parse(body) } } }).catch(() => ({ order: null }))
    busy.current = false
    const unchanged = JSON.stringify(pending.current) === body
    if (result.order) {
      writeStored(lastKey, { shopping: result.order.shopping, boom: result.order.boom, cost: result.order.cost, dishware: result.order.dishware })
      if (unchanged) {
        pending.current = noEdits()
        if (JSON.stringify(readStored(pendingKey)) === body) writeStored(pendingKey, null)
      }
      if (alive.current) {
        setBase(result.order)
        setEdits(pending.current)
      }
      if (!unchanged) {
        void flush()
        return
      }
    }
    if (!alive.current) return
    setState(result.order ? 'saved' : 'queued')
    if (!result.order) schedule(8000)
  }

  function change(next: Partial<ShopEdits>, delay = 600) {
    pending.current = mergeEdits(pending.current, next)
    setEdits(pending.current)
    writeStored(pendingKey, pending.current)
    setState('idle')
    schedule(delay)
  }

  function edit(item: Item, next: ItemEdit, delay = 600) {
    change({ items: { [item.key]: next } }, delay)
  }

  async function loadPhotos() {
    const result = await (listBoomPhotosFn as unknown as Call<{ items: string[] | null }>)({ data: { id: loaded.id } }).catch(() => ({ items: null }))
    if (!alive.current) return
    const found = result.items
    if (found) setPhotos(current => [...new Set([...current, ...found])])
    setPhotoState(found ? 'ready' : 'error')
  }

  const keepPhoto = (id: string) => setPhotos(current => [...new Set([...current, id])])
  const dropPhoto = (id: string) => setPhotos(current => current.filter(known => known !== id))

  useEffect(() => {
    if (inShop && photoState === 'none') void loadPhotos()
  }, [inShop])

  useEffect(() => {
    alive.current = true
    const last = readStored<Partial<Pick<Order, 'shopping' | 'boom' | 'cost' | 'dishware'>>>(lastKey)
    if (!navigator.onLine && last) setBase({ ...loaded, ...last })
    const old = readStored<OldPending>(oldPendingKey)
    const waiting = readStored<ShopEdits>(pendingKey)
    const restored = mergeEdits(old ? fromOldPending(old) : noEdits(), waiting ?? {})
    if (hasEdits(restored)) {
      change(restored, 0)
      writeStored(oldPendingKey, null)
    }
    const filter = readStored<{ kind?: string; shop?: string }>(filterKey)
    const linked = new URLSearchParams(window.location.search).get('shop')
    const known = (id: string | null | undefined) => id === '' || settings.shops.some(entry => entry.id === id)
    if (linked === 'all') show('all', 'all')
    else if (linked && known(linked)) show('all', linked)
    else if (filter) {
      setKindFilter(itemKinds.find(kind => kind === filter.kind) ?? 'all')
      setShopFilter(known(filter.shop) ? String(filter.shop) : 'all')
    }
    const online = () => void flush()
    window.addEventListener('online', online)
    return () => {
      alive.current = false
      window.removeEventListener('online', online)
      if (timer.current !== null) window.clearTimeout(timer.current)
      void flush()
    }
  }, [])

  function add(event: React.FormEvent) {
    event.preventDefault()
    const lines = draft.split('\n').map(line => line.replace(/^[\s•*–-]+/, '').trim()).filter(Boolean)
    if (lines.length === 0) return
    const stamp = Date.now()
    const added = lines.map((line, index) => ({ id: `item-${stamp}-${index}`, ...splitLine(line) }))
    if (shop) {
      for (const item of added) {
        const key = tagKey(item.name)
        const tag = tags[key]
        wanted.current[key] = shop.id
        if (tag && storeOf(tag, settings) !== shop.id) void saveTag(key, { ...tag, by: 'user', store: shop.id })
      }
    }
    change({ added })
    setDraft('')
    show('all', shop ? shop.id : 'all')
  }

  function remove(item: Item) {
    if (!window.confirm(`Удалить из списка: ${item.name}?`)) return
    setEditing(null)
    edit(item, { removed: true })
    if (!photos.includes(item.photo)) return
    dropPhoto(item.photo)
    void (setBoomPhotoFn as unknown as Call<{ ok: boolean }>)({ data: { id: loaded.id, item: item.photo, image: null } }).catch(() => null)
  }

  async function saveTag(key: string, next: ItemTag) {
    const before = tags[key]
    setTagError(false)
    setTags(current => ({ ...current, [key]: next }))
    const result = await (saveTagFn as unknown as Call<{ ok: boolean }>)({ data: { key, tag: next } }).catch(() => ({ ok: false }))
    if (result.ok || !alive.current) return
    setTagError(true)
    setTags(current => {
      const copy = { ...current }
      if (before) copy[key] = before
      else delete copy[key]
      return copy
    })
  }

  function setTag(item: Item, patch: Partial<ItemTag>) {
    void saveTag(item.tag, { kind: 'food', by: 'user', store: null, ...tagOf(item), ...patch })
  }

  async function carryTag(from: string, to: string) {
    const result = await (carryTagFn as unknown as Call<{ tag: ItemTag | null }>)({ data: { from, to } }).catch(() => ({ tag: null }))
    const tag = result.tag
    if (tag && alive.current) setTags(current => ({ ...current, [to]: tag }))
  }

  function rename(event: React.FormEvent, item: Item) {
    event.preventDefault()
    const name = (editing?.name ?? '').replace(/\s+/g, ' ').trim()
    const qty = (editing?.qty ?? '').replace(/\s+/g, ' ').trim()
    if (!name) return
    setEditing(null)
    const next: ItemEdit = { ...(name !== item.name ? { name } : {}), ...(qty !== item.qty ? { qty } : {}) }
    if (Object.keys(next).length === 0) return
    const nextTag = tagKey(name, item.source === 'boom')
    const tag = tags[item.tag]
    if (nextTag !== item.tag && !tags[nextTag] && tag?.by === 'user') {
      setTags(current => ({ ...current, [nextTag]: tag }))
      void carryTag(item.tag, nextTag)
    }
    edit(item, next, 0)
  }

  async function sortItems(names: string[]) {
    setAgent('working')
    const result = await (classifyFn as unknown as Call<{ ok: boolean; tags: Record<string, ItemTag> }>)({ data: { names } }).catch(() => ({ ok: false, tags: {} as Record<string, ItemTag> }))
    if (!alive.current) return
    setTags(current => ({ ...current, ...result.tags }))
    setAgent(result.ok ? 'done' : 'error')
    for (const [key, tag] of Object.entries(result.tags)) {
      const target = wanted.current[key]
      if (target && storeOf(tag, settings) !== target) void saveTag(key, { ...tag, by: 'user', store: target })
    }
  }

  const unsorted = items.filter(item => item.source !== 'boom' && !tags[item.tag])
  const unsortedKey = unsorted.map(item => item.tag).join('|')

  useEffect(() => {
    const fresh = unsorted.filter(item => !asked.current.has(item.tag))
    if (fresh.length === 0 || !navigator.onLine) return
    fresh.forEach(item => asked.current.add(item.tag))
    void sortItems(fresh.map(item => item.name))
  }, [unsortedKey])

  function setReceipts(next: Receipt[]) {
    if (shop) change({ receipts: { [shop.id]: next } })
  }

  function finish(costs: PostedCosts) {
    setFinishing(false)
    change({ finish: { finished: true, finishedAt: new Date().toISOString(), estimate: Math.round(sumOf(items) * 100) / 100, actual: actual === null ? '' : String(Math.round(actual * 100) / 100), ...(Object.keys(costs).length > 0 ? { costs } : {}) } }, 0)
  }

  function reopen() {
    change({ finish: { finished: false, finishedAt: null, estimate: saved.estimate, actual: saved.actual } }, 0)
  }

  const missed = shopRows.map(entry => ({ shop: entry.name, names: entry.items.filter(item => !isChecked(item)).map(item => item.name) })).filter(entry => entry.names.length > 0)
  const noReceipts = shopRows.filter(entry => entry.id !== '' && entry.receipts === 0 && entry.items.some(isChecked)).map(entry => entry.name)
  const emptyReceipts = receiptShops.flatMap(id => receiptsOf(order, id).filter(receipt => parseNumber(receipt.sum) === null).map(receipt => receiptName(settings.shops.find(entry => entry.id === id)?.name ?? 'Удалённый магазин', receipt)))
  const split = splitCosts(shopRows.filter(entry => entry.id !== '').map(entry => {
    const main = mainSide(entry.id, settings.main)
    return {
      name: entry.name,
      main,
      receipts: entry.receipts,
      bought: entry.items.filter(isChecked).map(item => {
        const tag = tagOf(item)
        return { name: item.name, side: tag ? sideOf(tag.kind) : main, cost: item.cost }
      }),
    }
  }))

  const deviation = actual !== null ? actual - plannedTotal : null
  const personal = order.personal === true
  const title = `${order.name || 'Без имени'}${order.date ? `, ${formatEventDate(order.date)}` : ''}`
  const menuUsed = order.finalMenu ? 'окончательное меню' : 'предложенное меню'

  return (
    <main className={inShop ? 'ord-page shop-page boom-page' : 'ord-page shop-page'} dir="ltr" lang="ru">
      <header className="ord-top">
        <h1>{shop ? shop.name : 'Закупка'}</h1>
        <div className="ord-top-actions">{inShop ? <button type="button" className="ord-link" onClick={() => show('all', 'all')}>Весь список</button> : <a href="/app/shopping" className="ord-link">К закупкам</a>}</div>
      </header>
      <section className="shop-head">
        <strong>{title}</strong>
        {!inShop && !personal && <span>Гостей: {list.guests ?? 'не указано'} ({order.confirmedGuests ? 'подтверждено' : 'из заявки'}). Список по: {menuUsed}.</span>}
        {saved.finished && <span className="shop-archive">Закупка завершена{saved.finishedAt ? `, ${new Date(saved.finishedAt).toLocaleDateString('ru-RU', { timeZone: 'Asia/Jerusalem' })}` : ''}. Список в архиве, менять нельзя.</span>}
      </section>
      {!inShop && !personal && list.guests === null && <p className="ord-warning">В заявке не указано число гостей, поэтому количества посчитать нельзя. Укажите «подтверждённое количество гостей» в заявке.</p>}
      {!inShop && list.missing.length > 0 && (
        <details className="ord-warning shop-missing">
          <summary>Продукты посчитаны не для всех блюд, нет данных: {list.missing.length}</summary>
          {list.missing.map(item => `${item.dish} (${item.reason})`).join('; ')}. <a href="/dishes">Заполнить рецепты</a>
        </details>
      )}
      {items.length > 0 && (
        <>
          <div className="shop-filters" role="group" aria-label="Магазин">
            <button type="button" aria-pressed={shopFilter === 'all'} onClick={() => show('all', 'all')}>Все магазины</button>
            {[...settings.shops, { id: '', name: 'Без магазина' }].map(entry => {
              const count = items.filter(item => shopOf(item) === entry.id).length
              return count > 0 || shopFilter === entry.id ? <button key={entry.id} type="button" aria-pressed={shopFilter === entry.id} onClick={() => show('all', entry.id)}>{entry.name} {count}</button> : null
            })}
          </div>
          {!inShop && (
            <div className="shop-filters" role="group" aria-label="Тип">
              {(['all', ...itemKinds] as const).map(kind => (
                <button key={kind} type="button" aria-pressed={kindFilter === kind} onClick={() => show(kind, 'all')}>{kind === 'all' ? 'Все' : kindLabels[kind]} {kind === 'all' ? items.length : items.filter(item => tagOf(item)?.kind === kind).length}</button>
              ))}
            </div>
          )}
          <p className="shop-agent" role="status">
            {agent === 'working' ? 'Агент разбирает список на продукты, овощи и посуду…' : agent === 'error' ? 'Агент разобрал не всё. Поставьте тип сами или повторите.' : agent === 'done' ? 'Агент разобрал список. Если ошибся, поправьте, он запомнит.' : ''}
            {agent === 'error' && unsorted.length > 0 && <button type="button" onClick={() => void sortItems(unsorted.map(item => item.name))}>Повторить</button>}
          </p>
          {tagError && <p className="ord-warning">Признак не сохранился, нет связи. Попробуйте ещё раз.</p>}
          {inShop && photoState === 'error' && <p className="ord-warning">Не удалось загрузить фото. <button type="button" className="ord-secondary" onClick={() => void loadPhotos()}>Повторить</button></p>}
          {inShop && !saved.finished && shown.length > 0 && <button type="button" className="boom-toggle" aria-pressed={managing} onClick={() => { setManaging(!managing); setEditing(null) }}>{managing ? 'Готово' : 'Изменить магазин, название или удалить'}</button>}
        </>
      )}
      {items.length === 0 ? <p className="ord-empty">Пока нечего закупать.</p> : shown.length === 0 ? <p className="ord-empty">Здесь пусто.</p> : (
        <ul className="shop-list">
          {shown.map(item => {
            const checked = isChecked(item)
            const tag = tagOf(item)
            const row = (
              <label>
                <input type="checkbox" checked={checked} disabled={saved.finished} onChange={() => edit(item, { checked: !checked })} />
                <span className="shop-name"><b>{item.name}</b>{(!inShop || item.source === 'recipe') && <small>{item.note}</small>}</span>
                {!inShop && <span className="shop-qty">{item.qty}</span>}
                {!inShop && <span className="shop-cost">{item.cost === null ? 'нет цены' : `${item.guess ? '≈ ' : ''}${money(item.cost)}`}</span>}
              </label>
            )
            return (
              <li key={item.key} className={checked ? 'done' : ''}>
                {inShop ? (
                  <>
                    <div className="boom-top">{row}<BoomPhoto orderId={loaded.id} itemId={item.photo} name={item.name} stored={photos.includes(item.photo)} onSaved={() => keepPhoto(item.photo)} onRemoved={() => dropPhoto(item.photo)} /></div>
                    <PriceLine item={item} disabled={saved.finished} onEdit={next => edit(item, next)} />
                  </>
                ) : row}
                {(!inShop || managing) && (
                  <div className="shop-tags">
                    <select className={tag ? `kind-${tag.kind}` : ''} value={tag?.kind ?? ''} aria-label={`Тип: ${item.name}`} onChange={event => setTag(item, { kind: event.target.value as ItemKind, by: 'user' })}>
                      {!tag && <option value="" disabled>Тип?</option>}
                      {itemKinds.map(kind => <option key={kind} value={kind}>{kindLabels[kind]}</option>)}
                    </select>
                    <select value={shopOf(item)} disabled={!tag} aria-label={`Магазин: ${item.name}`} onChange={event => setTag(item, { store: item.source !== 'boom' && tag && event.target.value === storeOf({ ...tag, store: null }, settings) ? null : event.target.value })}>
                      <option value="">Без магазина</option>
                      {settings.shops.map(entry => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
                    </select>
                    {!saved.finished && editing?.key !== item.key && <button type="button" onClick={() => setEditing({ key: item.key, name: item.name, qty: item.qty })} aria-label={`Изменить: ${item.name}`}>Изменить</button>}
                  </div>
                )}
                {!saved.finished && editing?.key === item.key && (
                  <form className="shop-rename" onSubmit={event => rename(event, item)}>
                    <input value={editing.name} maxLength={200} required autoFocus enterKeyHint="done" aria-label={`Новое название: ${item.name}`} onChange={event => setEditing({ ...editing, name: event.target.value })} />
                    <input value={editing.qty} maxLength={40} enterKeyHint="done" placeholder="Количество, например 2 кг" aria-label={`Количество с единицей: ${item.name}`} onChange={event => setEditing({ ...editing, qty: event.target.value })} />
                    <button type="submit" className="ord-save">Сохранить</button>
                    <button type="button" className="ord-secondary" onClick={() => setEditing(null)}>Отмена</button>
                    {item.source !== 'recipe' && <button type="button" className="shop-delete" onClick={() => remove(item)} aria-label={`Удалить: ${item.name}`}>Удалить</button>}
                  </form>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {!saved.finished && (
        <form className="shop-add" onSubmit={add}>
          <textarea value={draft} rows={3} maxLength={6000} onChange={event => setDraft(event.target.value)} placeholder={`${shop ? `Добавить в ${shop.name}` : 'Добавить в список'}, каждый товар с новой строки:\nМолоко 2 л\nФольга 1 шт`} aria-label="Добавить в список" />
          <button type="submit" className="ord-secondary">{shop ? 'Добавить' : 'Добавить и разобрать'}</button>
        </form>
      )}
      {shop && (
        <>
          <ShopReceipts key={shop.id} orderId={loaded.id} shop={shop.name} prefix={receiptPrefix(shop.id)} receipts={shopReceipts} photos={photos} disabled={saved.finished} onChange={setReceipts} onSaved={keepPhoto} onRemoved={dropPhoto} />
          <section className="shop-sum" aria-label={`Итого: ${shop.name}`}>
            <div className="shop-total-row"><span>Сумма по списку</span><strong>{money(sumOf(shown))}</strong></div>
            <div className="shop-total-row"><span>Сумма по чекам ({shopReceipts.length})</span><strong>{money(receiptsSum(shopReceipts))}</strong></div>
          </section>
        </>
      )}
      {!inShop && (
        <section className="shop-sum" aria-label="Итого">
          {shopRows.length > 0 && (
            <ul className="shop-stores">
              {shopRows.map(entry => (
                <li key={entry.id}>
                  <button type="button" onClick={() => show('all', entry.id)} disabled={entry.id !== '' && !settings.shops.some(known => known.id === entry.id)}>
                    <b>{entry.name}</b><strong>{money(sumOf(entry.items))}</strong>
                    <small>Куплено {entry.items.filter(isChecked).length} из {entry.items.length}</small><small>{entry.receipts > 0 ? `по чекам ${money(entry.receipts)}` : 'чеков нет'}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="shop-total-row"><span>Всего по списку{unpriced > 0 && !saved.finished ? ` (без цены: ${unpriced})` : ''}</span><strong>{money(plannedTotal)}</strong></div>
          <div className="shop-total-row"><span>{receiptsTotal > 0 || actual === null ? 'Всего по чекам' : 'Фактически, введено раньше'}</span><strong>{money(actual ?? 0)}</strong></div>
          {saved.finished && deviation !== null && <div className="shop-total-row"><span>Отклонение</span><strong className={deviation > 0 ? 'over' : 'under'}>{deviation > 0 ? '+' : ''}{money(deviation)}{plannedTotal > 0 ? ` (${deviation > 0 ? '+' : ''}${Math.round((deviation / plannedTotal) * 1000) / 10}%)` : ''}</strong></div>}
          {personal && saved.finished && order.cost !== null && <div className="shop-total-row"><span>Из них продукты</span><strong>{money(order.cost)}</strong></div>}
          {personal && saved.finished && order.dishware !== null && <div className="shop-total-row"><span>Из них посуда</span><strong>{money(order.dishware)}</strong></div>}
          <a className="ord-link" href="/app/shops">Настроить магазины</a>
          <div className="shop-actions">
            {saved.finished
              ? <button type="button" className="ord-secondary" onClick={reopen}>Вернуть в работу</button>
              : !finishing && <button type="button" className="ord-save" onClick={() => setFinishing(true)} disabled={items.length === 0}>Завершить закупку</button>}
          </div>
          {finishing && !saved.finished && <FinishCheck personal={personal} missed={missed} noReceipts={noReceipts} emptyReceipts={emptyReceipts} split={split} current={{ cost: order.cost, dishware: order.dishware }} posted={saved.posted ?? {}} money={money} onFinish={finish} onCancel={() => setFinishing(false)} />}
        </section>
      )}
      {items.length > 0 && (
        <div className="shop-bar">
          <span>Куплено {shown.filter(isChecked).length} из {shown.length}</span>
          <small role="status">{state === 'saving' ? 'Сохраняю…' : state === 'saved' ? 'Сохранено' : state === 'queued' ? 'Нет сети, сохранено на телефоне' : ''}</small>
          <strong>{money(sumOf(shown))}</strong>
        </div>
      )}
    </main>
  )
}
