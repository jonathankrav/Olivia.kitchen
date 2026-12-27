import { useEffect, useRef, useState } from 'react'
import { newId, useTasks } from '@/components/useTasks'
import { dayLabel, shiftISO, sortTasks, taskDone, todayISO, visibleTasks, type Task, type TaskOp, type TaskOrder } from '@/lib/tasks-types'

const presets = [
  { title: 'Закупки', before: 2 },
  { title: 'Заготовки', before: 1 },
  { title: 'Проверить перед выездом', before: 0 },
  { title: 'Проверить на месте', before: 0 },
]

function progress(task: Task) {
  return task.items.length > 0 ? `${task.items.filter(item => item.done).length} из ${task.items.length}` : ''
}

function TaskForm({ task, onSave, onDelete, onCancel }: { task: Task; onSave: (patch: { title: string; date: string; time: string }) => void; onDelete: () => void; onCancel: () => void }) {
  const [title, setTitle] = useState(task.title)
  const [date, setDate] = useState(task.date)
  const [time, setTime] = useState(task.time)
  return (
    <form className="task-form" onSubmit={event => { event.preventDefault(); if (title.trim()) onSave({ title: title.trim(), date, time }) }}>
      <input value={title} maxLength={200} required aria-label="Название дела" onChange={event => setTitle(event.target.value)} />
      <label>Дата<input type="date" value={date} onChange={event => setDate(event.target.value)} /></label>
      <label>Время<input type="time" value={time} onChange={event => setTime(event.target.value)} /></label>
      <div className="task-form-actions">
        <button type="submit" className="ord-save">Сохранить</button>
        <button type="button" className="ord-secondary" onClick={onCancel}>Отмена</button>
        <button type="button" className="list-delete" onClick={onDelete}>Удалить</button>
      </div>
    </form>
  )
}

function removeTask(task: Task, send: (...ops: TaskOp[]) => void) {
  if (!window.confirm(task.items.length > 0 ? `Удалить «${task.title}» вместе с пунктами (${task.items.length})?` : `Удалить «${task.title}»?`)) return false
  send({ type: 'remove', id: task.id })
  return true
}

export function TasksPage({ initial, orders }: { initial: Task[] | null; orders: TaskOrder[] }) {
  const { tasks, send, status } = useTasks(initial ?? [])
  const today = todayISO()
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(today)
  const [time, setTime] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const field = useRef<HTMLInputElement>(null)
  const list = visibleTasks(tasks, orders)
  const events = orders.filter(order => order.open && order.iso !== null && order.iso >= today).sort((a, b) => String(a.iso).localeCompare(String(b.iso)))
  const week = Array.from({ length: 7 }, (_, index) => shiftISO(today, index))
  const later = [...new Set([...list.map(task => task.date), ...events.map(order => String(order.iso))])].filter(day => day > week[6]).sort()
  const overdue = list.filter(task => task.date !== '' && task.date < today && !taskDone(task))
  const undated = list.filter(task => task.date === '')
  const past = list.filter(task => task.date !== '' && task.date < today && taskDone(task))

  useEffect(() => {
    if (!navigator.onLine) return
    for (const url of ['/app/tasks', ...events.map(order => `/app/tasks/${order.id}`)]) void fetch(url, { credentials: 'same-origin' }).catch(() => null)
  }, [])

  function add(event: React.FormEvent) {
    event.preventDefault()
    const text = title.replace(/\s+/g, ' ').trim()
    if (!text) return
    send({ type: 'add', task: { id: newId('task'), title: text, date, time, done: false, orderId: null, items: [], createdAt: new Date().toISOString() } })
    setTitle('')
    setTime('')
  }

  function toggle(task: Task) {
    const done = taskDone(task)
    const left = task.items.filter(item => !item.done).length
    if (task.items.length > 0 && !window.confirm(done ? `Снять отметки со всех пунктов «${task.title}»?` : `В «${task.title}» осталось пунктов: ${left}. Отметить всё сделанным?`)) return
    send({ type: 'done', id: task.id, done: !done })
  }

  function row(task: Task) {
    const order = orders.find(entry => entry.id === task.orderId)
    const done = taskDone(task)
    if (editing === task.id) return <li key={task.id}><TaskForm task={task} onCancel={() => setEditing(null)} onDelete={() => { if (removeTask(task, send)) setEditing(null) }} onSave={patch => { send({ type: 'edit', id: task.id, ...patch }); setEditing(null) }} /></li>
    return (
      <li key={task.id} className={done ? 'done' : ''}>
        <input type="checkbox" checked={done} aria-label={`Сделано: ${task.title}${order ? `, ${order.name}` : ''}`} onChange={() => toggle(task)} />
        <div className="task-text">
          {order ? <a href={`/app/tasks/${order.id}`}><b>{task.title}</b></a> : <b>{task.title}</b>}
          {(task.time || order) && <small>{[task.time, order?.name, progress(task)].filter(Boolean).join(' · ')}</small>}
        </div>
        {task.date !== '' && task.date < today && !done && <button type="button" onClick={() => send({ type: 'edit', id: task.id, date: today })} aria-label={`Перенести на сегодня: ${task.title}`}>На сегодня</button>}
        <button type="button" onClick={() => setEditing(task.id)} aria-label={`Изменить: ${task.title}`}>Изменить</button>
      </li>
    )
  }

  function day(iso: string) {
    const items = list.filter(task => task.date === iso)
    const orderEvents = events.filter(order => order.iso === iso)
    return (
      <section key={iso} className="task-day" aria-label={dayLabel(iso, today)}>
        <div className="task-day-top"><h2>{dayLabel(iso, today)}</h2><button type="button" onClick={() => { setDate(iso); field.current?.focus() }} aria-label={`Добавить дело: ${dayLabel(iso, today)}`}>Добавить</button></div>
        {orderEvents.map(order => <a key={order.id} className="task-event" href={`/app/tasks/${order.id}`}>Заказ: {order.name}{order.guests ? `, ${order.guests} гост.` : ''}<span>Чек-лист →</span></a>)}
        {items.length > 0 ? <ul className="task-list">{items.map(row)}</ul> : orderEvents.length === 0 && <p className="app-muted">Дел нет</p>}
      </section>
    )
  }

  return (
    <main className="ord-page app-page" dir="ltr" lang="ru">
      <header className="ord-top"><h1>Дела</h1><span className="app-date" role="status">{status}</span></header>
      {initial === null ? <p className="ord-warning">Не удалось загрузить дела. Обновите страницу.</p> : (
        <>
          <form className="task-form task-add" onSubmit={add}>
            <input ref={field} value={title} maxLength={200} enterKeyHint="done" placeholder="Новое дело, например «Спортзал»" aria-label="Новое дело" onChange={event => setTitle(event.target.value)} />
            <label>Дата<input type="date" value={date} onChange={event => setDate(event.target.value)} /></label>
            <label>Время<input type="time" value={time} onChange={event => setTime(event.target.value)} /></label>
            <div className="task-form-actions"><button type="submit" className="ord-save">Добавить дело</button></div>
          </form>
          {overdue.length > 0 && <section className="task-day task-overdue" aria-label="Просрочено"><div className="task-day-top"><h2>Просрочено: {overdue.length}</h2></div><ul className="task-list">{overdue.map(row)}</ul></section>}
          {week.map(day)}
          {later.map(day)}
          {undated.length > 0 && <section className="task-day" aria-label="Без даты"><div className="task-day-top"><h2>Без даты</h2></div><ul className="task-list">{undated.map(row)}</ul></section>}
          {past.length > 0 && <details className="list-archive"><summary>Сделано раньше: {past.length}</summary><ul className="task-list">{past.map(row)}</ul></details>}
        </>
      )}
    </main>
  )
}

export function OrderTasksPage({ initial, order, orders }: { initial: Task[] | null; order: TaskOrder | null; orders: TaskOrder[] }) {
  const { tasks, send, status } = useTasks(initial ?? [])
  const [managing, setManaging] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const today = todayISO()

  if (!order) {
    return (
      <main className="ord-page app-page" dir="ltr" lang="ru">
        <header className="ord-top"><h1>Чек-лист</h1><div className="ord-top-actions"><a href="/app/tasks" className="ord-link">К делам</a></div></header>
        <p className="ord-empty">{initial === null ? 'Не удалось загрузить чек-лист. Обновите страницу.' : 'Заявка не найдена.'}</p>
      </main>
    )
  }

  const orderId = order.id
  const iso = order.iso
  const blocks = sortTasks(tasks.filter(task => task.orderId === orderId))
  const others = orders.filter(entry => entry.open && entry.id !== orderId && entry.iso !== null && entry.iso >= today)

  function block(title: string, before: number, index = 0): TaskOp {
    const planned = iso ? shiftISO(iso, -before) : ''
    const date = planned && iso && iso >= today && planned < today ? today : planned
    return { type: 'add', task: { id: newId('task'), title, date, time: '', done: false, orderId, items: [], createdAt: new Date(Date.now() + index).toISOString() } }
  }

  function addItems(event: React.FormEvent, task: Task) {
    event.preventDefault()
    const lines = (drafts[task.id] ?? '').split('\n').map(text => text.replace(/^[\s•*–-]+/, '').replace(/\s+/g, ' ').trim()).filter(Boolean)
    if (lines.length === 0) return
    send({ type: 'items', id: task.id, add: lines.map(text => ({ id: newId('item'), text })) })
    setDrafts({ ...drafts, [task.id]: '' })
  }

  return (
    <main className="ord-page app-page" dir="ltr" lang="ru">
      <header className="ord-top"><h1>Чек-лист</h1><div className="ord-top-actions"><a href="/app/tasks" className="ord-link">К делам</a></div></header>
      <section className="shop-head"><strong>{order.name}{iso ? `: ${dayLabel(iso, today).toLowerCase()}` : ''}</strong><span className="task-status" role="status">{status}</span></section>
      <div className="app-card-links task-links"><a href={`/shopping/${orderId}?shop=all`}>Общий список покупок</a><a href={`/orders?open=${orderId}`}>Заявка</a></div>
      {initial === null ? <p className="ord-warning">Не удалось загрузить чек-лист. Обновите страницу.</p> : (
        <>
          {blocks.length === 0 && (
            <div className="task-empty">
              <p>Чек-лист пока пустой. Можно сразу создать четыре блока: закупки, заготовки, проверка перед выездом и на месте. Даты поставятся от дня заказа, их можно поменять.</p>
              <button type="button" className="ord-save" onClick={() => send(...presets.map((preset, index) => block(preset.title, preset.before, index)))}>Создать четыре блока</button>
            </div>
          )}
          {blocks.map(task => (
            <section key={task.id} className="task-block" aria-label={task.title}>
              {editing === task.id
                ? <TaskForm task={task} onCancel={() => setEditing(null)} onDelete={() => { if (removeTask(task, send)) setEditing(null) }} onSave={patch => { send({ type: 'edit', id: task.id, ...patch }); setEditing(null) }} />
                : (
                  <div className="task-block-top">
                    <div className="task-text"><p className="task-date">{[task.date ? dayLabel(task.date, today).replace(/(\d+) /, '$1\u00a0') : 'Без даты', task.time].filter(Boolean).join(', ')}</p><h2>{task.title}</h2>{progress(task) && <small>Сделано: {progress(task)}</small>}</div>
                    <button type="button" onClick={() => setEditing(task.id)} aria-label={`Изменить блок: ${task.title}`}>Изменить</button>
                  </div>
                )}
              {task.items.length > 0 && (
                <ul className="task-list">
                  {task.items.map(item => (
                    <li key={item.id} className={item.done && managing !== task.id ? 'done' : ''}>
                      {managing === task.id ? (
                        <>
                          <input className="task-item-edit" defaultValue={item.text} maxLength={300} aria-label={`Пункт: ${item.text}`} onBlur={event => { const text = event.target.value.replace(/\s+/g, ' ').trim(); if (text && text !== item.text) send({ type: 'item', id: task.id, itemId: item.id, text }) }} />
                          <button type="button" className="list-delete" onClick={() => send({ type: 'item', id: task.id, itemId: item.id, removed: true })} aria-label={`Удалить пункт: ${item.text}`}>Удалить</button>
                        </>
                      ) : <label><input type="checkbox" checked={item.done} onChange={() => send({ type: 'item', id: task.id, itemId: item.id, done: !item.done })} /><span>{item.text}</span></label>}
                    </li>
                  ))}
                </ul>
              )}
              {task.items.length > 0 && <button type="button" className="task-manage" aria-pressed={managing === task.id} onClick={() => setManaging(managing === task.id ? null : task.id)}>{managing === task.id ? 'Готово' : 'Исправить или удалить пункты'}</button>}
              <form className="shop-add" onSubmit={event => addItems(event, task)}>
                <textarea value={drafts[task.id] ?? ''} rows={2} maxLength={6000} placeholder="Добавить пункты, каждый с новой строки" aria-label={`Добавить пункты: ${task.title}`} onChange={event => setDrafts({ ...drafts, [task.id]: event.target.value })} />
                <button type="submit" className="ord-secondary">Добавить пункты</button>
              </form>
            </section>
          ))}
          <section className="app-block" aria-label="Добавить блок">
            <h2>Добавить блок</h2>
            <div className="shop-filters">
              {presets.map(preset => <button key={preset.title} type="button" onClick={() => send(block(preset.title, preset.before))}>{preset.title}</button>)}
              <button type="button" onClick={() => { const op = block('Новый блок', 0); send(op); if (op.type === 'add') setEditing(op.task.id) }}>Свой блок</button>
            </div>
            <p className="app-muted">Если заготовки идут в разные дни, добавьте блок на каждый день.</p>
          </section>
          {others.length > 0 && <section className="app-block" aria-label="Другие заявки"><h2>Другие заявки</h2><div className="app-card-links">{others.map(entry => <a key={entry.id} href={`/app/tasks/${entry.id}`}>{entry.name}</a>)}</div></section>}
        </>
      )}
    </main>
  )
}
