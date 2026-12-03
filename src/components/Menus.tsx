import { useMemo, useState } from 'react'
import { Link, useRouter } from '@tanstack/react-router'
import { logoutOrders } from '@/lib/orders'
import { deleteMenuSet, saveMenuSet, saveTranslationFn } from '@/lib/menus'
import { sections } from '@/lib/content'
import type { CustomDish } from '@/lib/dishes-types'
import { kashrutText, kashrutLevels, kashrutTypes, menuKinds, presetTags, type MenuKashrut, type MenuKind, type MenuPrice, type MenuSet, type Translation } from '@/lib/menus-types'

type Call<T> = (options: { data: Record<string, unknown> }) => Promise<T>

type Draft = { id: string; kind: MenuKind; name: string; nameEn: string; nameHe: string; autoEn?: boolean; autoHe?: boolean; published: boolean; tags: string[]; kashrut: MenuKashrut[]; dishes: string[]; extra: string; prices: MenuPrice[]; note: string }

function fmt(value: number) {
  return (Math.round(value * 100) / 100).toLocaleString('ru-RU', { maximumFractionDigits: 2 })
}

function guestsLabel(price: MenuPrice) {
  if (price.from && price.to) return price.from === price.to ? `${price.from} гостей` : `${price.from}–${price.to} гостей`
  if (price.from) return `от ${price.from} гостей`
  if (price.to) return `до ${price.to} гостей`
  return 'любое число гостей'
}

function totalLabel(price: MenuPrice) {
  if (price.per !== 'person') return ''
  const unit = Number(price.price)
  const from = Number(price.from)
  const to = Number(price.to)
  if (from > 0 && to > from) return `≈ ${fmt(unit * from)}–${fmt(unit * to)} ₪ всего`
  if (from > 0) return `≈ ${fmt(unit * from)} ₪ всего`
  return ''
}

function moved<T>(list: T[], index: number, step: -1 | 1): T[] {
  const target = index + step
  if (target < 0 || target >= list.length) return list
  const copy = [...list]
  ;[copy[index], copy[target]] = [copy[target], copy[index]]
  return copy
}

function allDishes(menu: { dishes: string[]; extra: string }) {
  const own = menu.extra.split('\n').map(entry => entry.replace(/\s+/g, ' ').trim()).filter(Boolean)
  return [...menu.dishes, ...own.filter(entry => !menu.dishes.includes(entry))]
}

function blank(kind: MenuKind): Draft {
  return { id: '', kind, name: '', nameEn: '', nameHe: '', published: false, tags: [], kashrut: [], dishes: [], extra: '', prices: [], note: '' }
}

function Editor({ draft, categories, allTags, configured, onSaved, onCancel, onDeleted }: {
  draft: Draft
  categories: { title: string; items: string[] }[]
  allTags: string[]
  configured: boolean
  onSaved: (menu: MenuSet) => void
  onCancel: () => void
  onDeleted: (id: string) => void
}) {
  const [value, setValue] = useState<Draft>({ ...draft, dishes: allDishes(draft), extra: '' })
  const [search, setSearch] = useState('')
  const [newTag, setNewTag] = useState('')
  const [newDish, setNewDish] = useState('')
  const [state, setState] = useState<'idle' | 'saving' | 'error'>('idle')
  const query = search.trim().toLowerCase()
  const tags = [...allTags, ...value.tags.filter(tag => !allTags.includes(tag))]

  function toggle<K extends 'tags' | 'dishes'>(key: K, item: string) {
    setValue(current => ({ ...current, [key]: current[key].includes(item) ? current[key].filter(entry => entry !== item) : [...current[key], item] }))
  }

  const known = new Set(categories.flatMap(category => category.items))
  const own = value.dishes.filter(item => !known.has(item))

  function addDish() {
    const dish = newDish.replace(/\s+/g, ' ').trim().slice(0, 120)
    if (!dish) return
    setValue(current => (current.dishes.some(entry => entry.toLowerCase() === dish.toLowerCase()) ? current : { ...current, dishes: [...current.dishes, dish] }))
    setNewDish('')
  }

  function addTag() {
    const tag = newTag.replace(/\s+/g, ' ').trim().slice(0, 40)
    if (!tag) return
    setValue(current => (current.tags.some(entry => entry.toLowerCase() === tag.toLowerCase()) ? current : { ...current, tags: [...current.tags, tag] }))
    setNewTag('')
  }

  async function save() {
    if (!value.name.trim()) {
      setState('error')
      return
    }
    setState('saving')
    const result = await (saveMenuSet as unknown as Call<{ menu: MenuSet | null }>)({ data: { menu: value } })
    if (result.menu) onSaved(result.menu)
    else setState('error')
  }

  async function remove() {
    if (!value.id) return onCancel()
    if (!window.confirm('Удалить этот вариант меню?')) return
    const result = await (deleteMenuSet as unknown as Call<{ ok: boolean }>)({ data: { id: value.id } })
    if (result.ok) onDeleted(value.id)
    else setState('error')
  }

  return (
    <div className="menus-editor">
      <label>Название варианта
        <input value={value.name} maxLength={90} placeholder="например, Лёгкий фуршет с рыбой" onChange={event => setValue({ ...value, name: event.target.value })} />
      </label>
      <label className="menus-publish">
        <input type="checkbox" checked={value.published} onChange={event => setValue({ ...value, published: event.target.checked })} />
        <span>Показывать на сайте (раздел «Варианты меню»)</span>
      </label>
      <div className="menus-names">
        <label>Название на иврите (для сайта){value.autoHe && value.nameHe === draft.nameHe ? <small className="menus-hint">переведено автоматически, поправьте при необходимости</small> : null}
          <input dir="rtl" value={value.nameHe} maxLength={90} placeholder="после сохранения переведётся автоматически" onChange={event => setValue({ ...value, nameHe: event.target.value })} />
        </label>
        <label>Название по-английски (для сайта){value.autoEn && value.nameEn === draft.nameEn ? <small className="menus-hint">переведено автоматически, поправьте при необходимости</small> : null}
          <input dir="ltr" value={value.nameEn} maxLength={90} placeholder="после сохранения переведётся автоматически" onChange={event => setValue({ ...value, nameEn: event.target.value })} />
        </label>
      </div>
      <div className="menus-field">
        <span>Кашрут</span>
        <div className="menus-chips">
          {kashrutTypes.map(entry => {
            const on = value.kashrut.some(item => item.type === entry.id)
            return (
              <button type="button" key={entry.id} className={on ? 'on' : ''} aria-pressed={on} onClick={() => setValue(current => ({ ...current, kashrut: on ? current.kashrut.filter(item => item.type !== entry.id) : [...current.kashrut, { type: entry.id, levels: [] }] }))}>{entry.label}</button>
            )
          })}
        </div>
        {value.kashrut.filter(item => item.type === 'meat' || item.type === 'dairy').map(item => (
          <div className="menus-chips menus-level" key={item.type}>
            <b>{kashrutTypes.find(entry => entry.id === item.type)?.label}:</b>
            {kashrutLevels.map(entry => (
              <button type="button" key={entry.id} className={item.levels.includes(entry.id) ? 'on' : ''} aria-pressed={item.levels.includes(entry.id)} onClick={() => setValue(current => ({ ...current, kashrut: current.kashrut.map(row => (row.type === item.type ? { ...row, levels: row.levels.includes(entry.id) ? row.levels.filter(level => level !== entry.id) : [...row.levels, entry.id] } : row)) }))}>{entry.label}</button>
            ))}
          </div>
        ))}
      </div>
      <div className="menus-field">
        <span>Подходит для</span>
        <div className="menus-chips">
          {tags.map(tag => (
            <button type="button" key={tag} className={value.tags.includes(tag) ? 'on' : ''} aria-pressed={value.tags.includes(tag)} onClick={() => toggle('tags', tag)}>{tag}</button>
          ))}
        </div>
        <div className="menus-addtag">
          <input value={newTag} maxLength={40} placeholder="Свой признак, например: Яхты" onChange={event => setNewTag(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addTag() } }} />
          <button type="button" className="ord-secondary" onClick={addTag}>Добавить</button>
        </div>
      </div>
      <div className="menus-field">
        <span>Блюда ({value.dishes.length})</span>
        <input type="search" value={search} placeholder="Поиск блюда" onChange={event => setSearch(event.target.value)} />
        <div className="menus-dishes">
          {categories.map(category => {
            const items = category.items.filter(item => !query || item.toLowerCase().includes(query))
            if (items.length === 0) return null
            return (
              <fieldset key={category.title}>
                <legend>{category.title}</legend>
                {items.map(item => (
                  <label key={item} className="menus-check">
                    <input type="checkbox" checked={value.dishes.includes(item)} onChange={() => toggle('dishes', item)} />
                    <span>{item}</span>
                  </label>
                ))}
              </fieldset>
            )
          })}
          {own.length > 0 && (
            <fieldset>
              <legend>Свои позиции</legend>
              {own.map(item => (
                <label key={item} className="menus-check">
                  <input type="checkbox" checked onChange={() => toggle('dishes', item)} />
                  <span>{item}</span>
                </label>
              ))}
            </fieldset>
          )}
        </div>
        <div className="menus-addtag">
          <input value={newDish} maxLength={120} placeholder="Добавить своё блюдо, которого нет в списке" onChange={event => setNewDish(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addDish() } }} />
          <button type="button" className="ord-secondary" onClick={addDish}>Добавить</button>
        </div>
        {value.dishes.length > 1 && (
          <div className="menus-order">
            <span>Порядок в меню</span>
            <ol>
              {value.dishes.map((item, index) => (
                <li key={item}>
                  <em>{item}</em>
                  <button type="button" className="ord-secondary" aria-label="Выше" disabled={index === 0} onClick={() => setValue(current => ({ ...current, dishes: moved(current.dishes, index, -1) }))}>↑</button>
                  <button type="button" className="ord-secondary" aria-label="Ниже" disabled={index === value.dishes.length - 1} onClick={() => setValue(current => ({ ...current, dishes: moved(current.dishes, index, 1) }))}>↓</button>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
      <div className="menus-field">
        <span>Цена в зависимости от числа гостей</span>
        {value.prices.map((price, index) => {
          const patch = (change: Partial<MenuPrice>) => setValue(current => ({ ...current, prices: current.prices.map((entry, position) => (position === index ? { ...entry, ...change } : entry)) }))
          return (
            <div className="menus-price-row" key={index}>
              <input inputMode="numeric" aria-label="Гостей от" placeholder="от" value={price.from} onChange={event => patch({ from: event.target.value })} />
              <span>–</span>
              <input inputMode="numeric" aria-label="Гостей до" placeholder="до" value={price.to} onChange={event => patch({ to: event.target.value })} />
              <input inputMode="decimal" aria-label="Цена, шекелей" placeholder="цена ₪" value={price.price} onChange={event => patch({ price: event.target.value })} />
              <select aria-label="Как считать цену" value={price.per} onChange={event => patch({ per: event.target.value as MenuPrice['per'] })}>
                <option value="person">за человека</option>
                <option value="total">за всё меню</option>
              </select>
              <span className="menus-move">
                <button type="button" className="ord-secondary" aria-label="Выше" disabled={index === 0} onClick={() => setValue(current => ({ ...current, prices: moved(current.prices, index, -1) }))}>↑</button>
                <button type="button" className="ord-secondary" aria-label="Ниже" disabled={index === value.prices.length - 1} onClick={() => setValue(current => ({ ...current, prices: moved(current.prices, index, 1) }))}>↓</button>
              </span>
              <button type="button" className="ord-delete" aria-label="Убрать цену" onClick={() => setValue(current => ({ ...current, prices: current.prices.filter((_, position) => position !== index) }))}>×</button>
            </div>
          )
        })}
        <div><button type="button" className="ord-secondary" onClick={() => setValue(current => ({ ...current, prices: [...current.prices, { from: '', to: '', price: '', per: 'person' }] }))}>Добавить цену</button></div>
        <small className="menus-hint">Например: от 10 до 20 гостей, 180 ₪ за человека. Оставьте «до» пустым, если это «от N гостей».</small>
      </div>
      <label>Примечание
        <textarea rows={3} value={value.note} maxLength={3000} onChange={event => setValue({ ...value, note: event.target.value })} />
      </label>
      {state === 'error' && <p className="ord-warning">{value.name.trim() ? 'Не удалось сохранить. Попробуйте ещё раз.' : 'Введите название варианта.'}</p>}
      <div className="dish-actions">
        <button type="button" className="ord-save" onClick={save} disabled={!configured || state === 'saving'}>{state === 'saving' ? 'Сохраняю…' : 'Сохранить'}</button>
        <button type="button" className="ord-secondary" onClick={onCancel}>Закрыть</button>
        {value.id && <button type="button" className="ord-delete" onClick={remove}>Удалить</button>}
      </div>
    </div>
  )
}

function minPrice(menu: MenuSet) {
  const unit = menu.prices.filter(price => price.per === 'person').map(price => Number(price.price))
  const total = menu.prices.filter(price => price.per === 'total').map(price => Number(price.price))
  if (unit.length > 0) return `от ${fmt(Math.min(...unit))} ₪ за человека`
  if (total.length > 0) return `от ${fmt(Math.min(...total))} ₪`
  return ''
}

function TranslationRow({ term, initial }: { term: string; initial: Translation }) {
  const [value, setValue] = useState(initial)
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')

  async function save(next: Translation) {
    setState('saving')
    const result = await (saveTranslationFn as unknown as Call<{ translation: Translation | null }>)({ data: { ru: term, en: next.en, he: next.he } })
    setState(result.translation ? 'saved' : 'error')
    if (result.translation) setValue(result.translation)
  }

  return (
    <li className="menus-tr-row">
      <b>{term}{value.auto ? <small> · авто</small> : null}</b>
      <input dir="ltr" aria-label={`${term}: по-английски`} placeholder="English" value={value.en} maxLength={90} onChange={event => setValue({ ...value, en: event.target.value, auto: false })} onBlur={() => save(value)} />
      <input dir="rtl" aria-label={`${term}: на иврите`} placeholder="עברית" value={value.he} maxLength={90} onChange={event => setValue({ ...value, he: event.target.value, auto: false })} onBlur={() => save(value)} />
      <small className="menus-hint">{state === 'saving' ? 'сохраняю…' : state === 'saved' ? 'сохранено' : state === 'error' ? 'не сохранилось' : ''}</small>
    </li>
  )
}

export function MenusApp({ initial, extras, translations, configured }: { initial: MenuSet[]; extras: CustomDish[]; translations: Record<string, Translation>; configured: boolean }) {
  const router = useRouter()
  const [menus, setMenus] = useState(initial)
  const [kind, setKind] = useState<MenuKind>('buffet')
  const [filter, setFilter] = useState<string | null>(null)
  const [kFilter, setKFilter] = useState<string | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const categories = useMemo(() => sections.ru.menu.categories.map((category, index) => ({ title: category.title, items: [...category.items, ...extras.filter(dish => dish.category === index).map(dish => dish.ru)] })), [extras])
  const allTags = useMemo(() => {
    const used = menus.flatMap(menu => menu.tags)
    return [...presetTags, ...used.filter((tag, index) => used.indexOf(tag) === index && !presetTags.includes(tag as (typeof presetTags)[number]))]
  }, [menus])
  const visible = menus.filter(menu => menu.kind === kind && (filter === null || menu.tags.includes(filter)) && (kFilter === null || menu.kashrut.some(item => item.type === kFilter)))
  const counts = Object.fromEntries(menuKinds.map(entry => [entry.id, menus.filter(menu => menu.kind === entry.id).length]))

  function saved(menu: MenuSet) {
    setMenus(list => (list.some(item => item.id === menu.id) ? list.map(item => (item.id === menu.id ? menu : item)) : [...list, menu]))
    setOpen(menu.id)
    setEditing(null)
  }

  async function leave() {
    await (logoutOrders as unknown as Call<{ ok: boolean }>)({ data: {} })
    await router.invalidate()
  }

  return (
    <main className="ord-page menus-page" dir="ltr" lang="ru">
      <header className="ord-top">
        <h1>Готовые меню</h1>
        <div className="ord-top-actions">
          <Link to="/orders" className="ord-link">Заявки</Link>
          <Link to="/dishes" className="ord-link">Меню и рецепты</Link>
          <button type="button" className="ord-secondary" onClick={leave}>Выйти</button>
        </div>
      </header>
      {!configured && <p className="ord-warning">Хранилище ещё не подключено в Vercel, поэтому меню не сохраняются.</p>}
      <p className="ord-state dish-intro">Здесь мы собираем готовые варианты меню. Выберите тип, нажмите «Новый вариант», отметьте блюда и для каких мест он подходит.</p>
      <div className="menus-tabs" role="tablist">
        {menuKinds.map(entry => (
          <button type="button" role="tab" key={entry.id} aria-selected={kind === entry.id} className={kind === entry.id ? 'on' : ''} onClick={() => { setKind(entry.id); setOpen(null); setEditing(null) }}>
            {entry.label} <small>{counts[entry.id]}</small>
          </button>
        ))}
      </div>
      <div className="menus-chips menus-filter" aria-label="Фильтр по признаку">
        <button type="button" className={filter === null ? 'on' : ''} onClick={() => setFilter(null)}>Все</button>
        {allTags.map(tag => <button type="button" key={tag} className={filter === tag ? 'on' : ''} onClick={() => setFilter(filter === tag ? null : tag)}>{tag}</button>)}
      </div>
      <div className="menus-chips menus-filter" aria-label="Фильтр по кашруту">
        <button type="button" className={kFilter === null ? 'on' : ''} onClick={() => setKFilter(null)}>Любой кашрут</button>
        {kashrutTypes.map(entry => <button type="button" key={entry.id} className={kFilter === entry.id ? 'on' : ''} onClick={() => setKFilter(kFilter === entry.id ? null : entry.id)}>{entry.label}</button>)}
      </div>
      <div className="dish-actions">
        <button type="button" className="ord-save" disabled={!configured} onClick={() => { setOpen('new'); setEditing(null) }}>Новый вариант</button>
      </div>
      {open === 'new' && (
        <div className="menus-card open">
          <Editor key="new" draft={blank(kind)} categories={categories} allTags={allTags} configured={configured} onSaved={saved} onCancel={() => setOpen(null)} onDeleted={() => setOpen(null)} />
        </div>
      )}
      {visible.length === 0 && open !== 'new' && <p className="ord-empty">{menus.some(menu => menu.kind === kind) ? 'Нет вариантов с таким признаком.' : 'Пока нет ни одного варианта.'}</p>}
      <ul className="menus-list">
        {visible.map(menu => {
          const isOpen = open === menu.id
          const count = allDishes(menu).length
          return (
            <li key={menu.id} className={`menus-card${isOpen ? ' open' : ''}`}>
              <button type="button" className="menus-summary" aria-expanded={isOpen} onClick={() => { setOpen(isOpen ? null : menu.id); setEditing(null) }}>
                <span className="menus-name">{menu.name}</span>
                <span className="menus-tags">{menu.published && <em className="menus-live">на сайте</em>}{menu.kashrut.map(item => <em className="menus-kashrut" key={item.type}>{kashrutText([item])}</em>)}{menu.tags.map(tag => <em key={tag}>{tag}</em>)}</span>
                <small>позиций: {count}{minPrice(menu) ? ` · ${minPrice(menu)}` : ''}</small>
              </button>
              {isOpen && (
                <>
                  <article className="menus-view">
                    <header className="menus-view-head">
                      <p>{menuKinds.find(entry => entry.id === menu.kind)?.label}</p>
                      <h2>{menu.name}</h2>
                      {(menu.tags.length > 0 || menu.kashrut.length > 0) && <div className="menus-tags">{menu.kashrut.map(item => <em className="menus-kashrut" key={item.type}>{kashrutText([item])}</em>)}{menu.tags.map(tag => <em key={tag}>{tag}</em>)}</div>}
                    </header>
                    {menu.prices.length > 0 && (
                      <section className="menus-prices" aria-label="Цены">
                        <h3>Стоимость</h3>
                        <ul>
                          {menu.prices.map((price, index) => (
                            <li key={index}>
                              <span className="menus-price-guests">{guestsLabel(price)}</span>
                              <span className="menus-price-sum"><b>{fmt(Number(price.price))} ₪</b> {price.per === 'person' ? 'за человека' : 'за всё меню'}</span>
                              {totalLabel(price) && <small>{totalLabel(price)}</small>}
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}
                    <section className="menus-courses">
                      <h3>Меню</h3>
                      <ul>{allDishes(menu).map(item => <li key={item}>{item}</li>)}</ul>
                    </section>
                    {menu.note && <section className="menus-notes"><h3>Примечание</h3><p>{menu.note}</p></section>}
                    {editing !== menu.id && (
                      <div className="dish-actions">
                        <button type="button" className="ord-secondary" onClick={() => setEditing(menu.id)}>Изменить</button>
                      </div>
                    )}
                  </article>
                  {editing === menu.id && (
                    <Editor key={menu.at} draft={{ id: menu.id, kind: menu.kind, name: menu.name, nameEn: menu.nameEn, nameHe: menu.nameHe, autoEn: menu.autoEn, autoHe: menu.autoHe, published: menu.published, tags: menu.tags, kashrut: menu.kashrut, dishes: menu.dishes, extra: menu.extra, prices: menu.prices, note: menu.note }} categories={categories} allTags={allTags} configured={configured} onSaved={saved} onCancel={() => setEditing(null)} onDeleted={id => { setMenus(list => list.filter(item => item.id !== id)); setOpen(null); setEditing(null) }} />
                  )}
                </>
              )}
            </li>
          )
        })}
      </ul>
      {Object.keys(translations).length > 0 && (
        <details className="menus-tr">
          <summary>Переводы блюд и признаков для сайта ({Object.keys(translations).length})</summary>
          <p className="menus-hint">Переведено автоматически. Поправьте поле, и оно сохранится само, когда вы из него выйдете.</p>
          <ul>{Object.entries(translations).map(([term, translation]) => <TranslationRow key={term} term={term} initial={translation} />)}</ul>
        </details>
      )}
    </main>
  )
}
