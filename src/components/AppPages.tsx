import { useEffect, useState } from 'react'
import { startRegistration } from '@simplewebauthn/browser'
import { listPasskeysFn, passkeyRegisterOptions, passkeyRegisterVerify, passkeyRemoveFn, type PasskeyInfo } from '@/lib/passkeys'
import { eventDateISO, formatEventDate, orderStatuses, type Order } from '@/lib/orders-types'
import { getPushState, pushSubscribe, pushTest, pushUnsubscribe, type PushState } from '@/lib/push'
import { taskDone, todayISO, visibleTasks, type Task, type TaskOrder } from '@/lib/tasks-types'
import { logoutOrders } from '@/lib/orders'
import { PersonalLists } from '@/components/PersonalLists'
import { useOnline } from '@/components/AppShell'

type Call<T> = (options?: { data: Record<string, unknown> }) => Promise<T>

function todayIsrael() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' })
}

function daysUntil(iso: string) {
  const [ty, tm, td] = todayIsrael().split('-').map(Number)
  const [y, m, d] = iso.split('-').map(Number)
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(ty, tm - 1, td)) / 86400000)
}

function dayWord(days: number) {
  if (days === 0) return 'сегодня'
  if (days === 1) return 'завтра'
  const last = days % 10
  const tail = days % 100
  const word = tail >= 11 && tail <= 14 ? 'дней' : last === 1 ? 'день' : last >= 2 && last <= 4 ? 'дня' : 'дней'
  return `через ${days} ${word}`
}

function statusLabel(status: Order['status']) {
  return orderStatuses.find(item => item.value === status)?.label ?? status
}

type Upcoming = { order: Order; iso: string; days: number }

function upcomingOrders(orders: Order[]): Upcoming[] {
  const list: Upcoming[] = []
  for (const order of orders) {
    if (order.status === 'cancelled' || order.status === 'done') continue
    const iso = eventDateISO(order.date)
    if (!iso) continue
    const days = daysUntil(iso)
    if (days >= 0) list.push({ order, iso, days })
  }
  return list.sort((a, b) => a.iso.localeCompare(b.iso))
}

function who(order: Order) {
  return order.name || order.phone || 'Без имени'
}

export function TodayPage({ orders, tasks, taskOrders }: { orders: Order[]; tasks: Task[]; taskOrders: TaskOrder[] }) {
  const open = visibleTasks(tasks, taskOrders).filter(task => task.date !== '' && !taskDone(task))
  const dueToday = open.filter(task => task.date === todayISO())
  const overdue = open.filter(task => task.date < todayISO())
  const upcoming = upcomingOrders(orders)
  const fresh = orders.filter(order => order.status === 'new')
  const attention = upcoming.filter(item => item.days <= 14 && !item.order.menuApprovedAt)
  const today = new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Jerusalem' })

  return (
    <main className="ord-page app-page" dir="ltr" lang="ru">
      <header className="ord-top"><h1>Сегодня</h1><span className="app-date">{today}</span></header>

      <section className="app-block">
        <h2>Дела на сегодня</h2>
        {overdue.length > 0 && <a className="app-alert" href="/app/tasks">Просрочено дел: {overdue.length}<span>Открыть</span></a>}
        {dueToday.length > 0 ? (
          <ul className="app-links">
            {dueToday.map(task => {
              const order = taskOrders.find(entry => entry.id === task.orderId)
              return <li key={task.id}><a href={order ? `/app/tasks/${order.id}` : '/app/tasks'}>{task.title}{(task.time || order) && <small>{[task.time, order?.name].filter(Boolean).join(' · ')}</small>}</a></li>
            })}
          </ul>
        ) : <p className="app-muted">На сегодня дел нет. <a href="/app/tasks">Открыть список дел</a></p>}
      </section>

      <section className="app-block">
        <h2>Требует внимания</h2>
        {fresh.length === 0 && attention.length === 0 && <p className="app-muted">Всё спокойно: новых заявок нет, меню ближайших мероприятий согласованы.</p>}
        {fresh.length > 0 && <a className="app-alert" href={fresh.length === 1 ? `/orders?open=${fresh[0].id}` : '/orders'}>Новых заявок: {fresh.length}<span>Открыть заявки</span></a>}
        {attention.map(({ order, days }) => (
          <a key={order.id} className="app-alert" href={`/orders?open=${order.id}`}>Меню не согласовано: {who(order)}<span>{dayWord(days)}</span></a>
        ))}
      </section>

      <section className="app-block">
        <h2>Ближайшие мероприятия</h2>
        {upcoming.length === 0 && <p className="app-muted">Мероприятий с датой пока нет.</p>}
        <ul className="app-cards">
          {upcoming.map(({ order, days }) => (
            <li key={order.id} className="app-card">
              <div className="app-card-top">
                <strong>{who(order)}</strong>
                <span className={`ord-badge ord-${order.status}`}>{statusLabel(order.status)}</span>
              </div>
              <div className="app-card-meta">{formatEventDate(order.date)} · {dayWord(days)}{order.guests ? ` · ${order.confirmedGuests || order.guests} гост.` : ''}</div>
              <div className="app-chips">
                <span className={order.menuApprovedAt ? 'chip ok' : 'chip warn'}>{order.menuApprovedAt ? 'Меню согласовано' : 'Меню не согласовано'}</span>
                {order.menuImage && <span className="chip">Есть фото меню</span>}
                {order.shopping?.finished && <span className="chip ok">Закупка завершена</span>}
              </div>
              <div className="app-card-links">
                <a href={`/orders?open=${order.id}`}>Заявка</a>
                <a href={`/app/tasks/${order.id}`}>Чек-лист</a>
                <a href={`/shopping/${order.id}?shop=all`}>Общий список</a>
                {order.boom && <a href={`/shopping/${order.id}?shop=boom`}>Boom</a>}
                {order.phone && <a href={`tel:${order.phone.replace(/[^\d+]/g, '')}`}>Позвонить</a>}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}

export function ShoppingHub({ orders, lists }: { orders: Order[]; lists: Order[] | null }) {
  const upcoming = upcomingOrders(orders)
  const online = useOnline()
  const [saved, setSaved] = useState(0)

  useEffect(() => {
    if (!navigator.onLine) return
    let done = 0
    const urls = ['/app', '/app/shopping', '/app/more', '/orders', ...upcoming.map(item => `/shopping/${item.order.id}`), ...(lists ?? []).filter(list => !list.shopping?.finished).map(list => `/shopping/${list.id}`)]
    Promise.all(urls.map(url => fetch(url, { credentials: 'same-origin' }).then(response => { if (response.ok) done += 1 }).catch(() => null))).then(() => setSaved(done))
  }, [])

  return (
    <main className="ord-page app-page" dir="ltr" lang="ru">
      <header className="ord-top"><h1>Закупки</h1></header>
      <p className="app-muted">{online ? (saved > 0 ? 'Списки сохранены на телефоне и будут открываться без интернета.' : 'Сохраняю списки на телефон…') : 'Нет сети. Списки открываются из сохранённого.'}</p>
      <PersonalLists initial={lists} />
      <section className="app-block" aria-label="По заявкам">
        <h2>По заявкам</h2>
        {upcoming.length === 0 && <p className="app-muted">Здесь появятся закупки для заявок с датой в будущем.</p>}
        <ul className="app-cards">
          {upcoming.map(({ order, days }) => {
            const bought = (order.shopping?.checked.length ?? 0) + (order.boom?.checked.length ?? 0)
            return (
              <li key={order.id} className="app-card">
                <a className="app-card-main" href={`/shopping/${order.id}?shop=all`}>
                  <div className="app-card-top"><strong>{who(order)}</strong><span className="app-go">Список →</span></div>
                  <div className="app-card-meta">{formatEventDate(order.date)} · {dayWord(days)}{order.guests ? ` · ${order.confirmedGuests || order.guests} гост.` : ''}</div>
                  <div className="app-chips">
                    {order.shopping?.finished ? <span className="chip ok">Закупка завершена</span> : <span className="chip">{bought > 0 ? `Куплено позиций: ${bought}` : 'Ещё не начата'}</span>}
                    <span className={order.menuApprovedAt ? 'chip ok' : 'chip warn'}>{order.menuApprovedAt ? 'Меню согласовано' : 'Меню не согласовано'}</span>
                  </div>
                </a>
                <div className="app-card-links"><a href={`/orders?open=${order.id}`}>Заявка</a>{order.boom && <a href={`/shopping/${order.id}?shop=boom`}>Список Boom</a>}</div>
              </li>
            )
          })}
        </ul>
      </section>
    </main>
  )
}

function urlBase64ToBytes(value: string) {
  const padded = value + '='.repeat((4 - (value.length % 4)) % 4)
  const raw = atob(padded.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, char => char.charCodeAt(0))
}

type PushMode = 'loading' | 'unsupported' | 'install' | 'blocked' | 'off' | 'on' | 'server'

function PushSettings() {
  const [mode, setMode] = useState<PushMode>('loading')
  const [info, setInfo] = useState<string>('')
  const [busy, setBusy] = useState(false)
  const [key, setKey] = useState('')

  useEffect(() => {
    let alive = true
    async function detect() {
      const state = await (getPushState as unknown as Call<PushState>)()
      if (!alive) return
      if (!state.authed || !state.ready) { setMode('server'); return }
      setKey(state.publicKey)
      const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
      if (!supported) { setMode(/iphone|ipad|ipod/i.test(navigator.userAgent) ? 'install' : 'unsupported'); return }
      if (Notification.permission === 'denied') { setMode('blocked'); return }
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.getSubscription()
      if (alive) setMode(subscription && Notification.permission === 'granted' ? 'on' : 'off')
    }
    detect().catch(() => alive && setMode('unsupported'))
    return () => { alive = false }
  }, [])

  async function enable() {
    setBusy(true)
    setInfo('')
    try {
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') { setMode(permission === 'denied' ? 'blocked' : 'off'); setBusy(false); return }
      const registration = await navigator.serviceWorker.ready
      const existing = await registration.pushManager.getSubscription()
      const subscription = existing ?? await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToBytes(key) as unknown as BufferSource })
      const response = await (pushSubscribe as unknown as Call<{ ok: boolean }>)({ data: { subscription: subscription.toJSON() } })
      setMode(response.ok ? 'on' : 'off')
      if (!response.ok) setInfo('Не удалось сохранить подписку. Попробуйте ещё раз.')
    } catch {
      setInfo('Не получилось включить уведомления.')
    }
    setBusy(false)
  }

  async function disable() {
    setBusy(true)
    try {
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.getSubscription()
      if (subscription) {
        await (pushUnsubscribe as unknown as Call<{ ok: boolean }>)({ data: { endpoint: subscription.endpoint } })
        await subscription.unsubscribe()
      }
      setMode('off')
    } catch {
      setInfo('Не получилось выключить.')
    }
    setBusy(false)
  }

  async function test() {
    setBusy(true)
    const result = await (pushTest as unknown as Call<{ sent: number; failed: number }>)().catch(() => ({ sent: 0, failed: 1 }))
    setInfo(result.sent > 0 ? 'Отправлено. Уведомление должно прийти через пару секунд.' : 'Не отправилось. Выключите и включите уведомления заново.')
    setBusy(false)
  }

  return (
    <section className="app-block">
      <h2>Уведомления</h2>
      {mode === 'loading' && <p className="app-muted">Проверяю…</p>}
      {mode === 'server' && <p className="app-muted">Уведомления на сервере ещё не настроены.</p>}
      {mode === 'unsupported' && <p className="app-muted">Этот браузер не поддерживает уведомления.</p>}
      {mode === 'install' && <p className="app-muted">На iPhone уведомления работают только в установленном приложении. Откройте этот адрес в Safari, нажмите «Поделиться», затем «На экран Домой», откройте приложение с экрана и вернитесь сюда.</p>}
      {mode === 'blocked' && <p className="app-muted">Уведомления запрещены. Разрешите их в Настройки, Уведомления, Olivia.</p>}
      {mode === 'off' && <><p className="app-muted">О новых заявках с сайта будет приходить уведомление.</p><button type="button" onClick={enable} disabled={busy}>Включить уведомления</button></>}
      {mode === 'on' && <><p className="app-muted">Уведомления включены на этом телефоне.</p><div className="ord-actions"><button type="button" className="ord-secondary" onClick={test} disabled={busy}>Тестовое уведомление</button><button type="button" className="ord-secondary" onClick={disable} disabled={busy}>Выключить</button></div></>}
      {info && <p className="app-muted" role="status">{info}</p>}
    </section>
  )
}

function PasskeySettings() {
  const [keys, setKeys] = useState<PasskeyInfo[] | null>(null)
  const [supported, setSupported] = useState(true)
  const [busy, setBusy] = useState(false)
  const [info, setInfo] = useState('')

  async function load() {
    const result = await (listPasskeysFn as unknown as Call<{ ok: boolean; keys: PasskeyInfo[]; supported: boolean }>)().catch(() => null)
    if (result?.ok) { setKeys(result.keys); setSupported(result.supported) } else setKeys([])
  }

  useEffect(() => { void load() }, [])

  async function add() {
    setBusy(true)
    setInfo('')
    try {
      const { options } = await (passkeyRegisterOptions as unknown as Call<{ options: unknown | null }>)()
      if (!options) { setInfo('На этом адресе Face ID включить нельзя. Откройте приложение с olivia.kitchen или olivia-kitchen-test.vercel.app.'); setBusy(false); return }
      const response = await startRegistration({ optionsJSON: options as never })
      const result = await (passkeyRegisterVerify as unknown as Call<{ ok: boolean }>)({ data: { response } })
      setInfo(result.ok ? 'Face ID включён на этом телефоне.' : 'Не получилось сохранить. Попробуйте ещё раз.')
      await load()
    } catch {
      setInfo('Включение отменено.')
    }
    setBusy(false)
  }

  async function remove(id: string) {
    setBusy(true)
    await (passkeyRemoveFn as unknown as Call<{ ok: boolean }>)({ data: { id } }).catch(() => null)
    await load()
    setBusy(false)
  }

  return (
    <section className="app-block">
      <h2>Вход по Face ID</h2>
      {keys === null && <p className="app-muted">Проверяю…</p>}
      {keys !== null && !supported && <p className="app-muted">Здесь Face ID включить нельзя, только на olivia.kitchen и olivia-kitchen-test.vercel.app.</p>}
      {keys !== null && supported && (
        <>
          <p className="app-muted">{keys.length === 0 ? 'Пока не включён. После включения вход будет по Face ID, а пароль останется запасным.' : 'Включён на устройствах:'}</p>
          {keys.length > 0 && (
            <ul className="app-links">
              {keys.map(key => (
                <li key={key.id} className="app-key"><span>{key.name}</span><button type="button" className="ord-secondary" onClick={() => remove(key.id)} disabled={busy}>Убрать</button></li>
              ))}
            </ul>
          )}
          <div className="ord-actions"><button type="button" onClick={add} disabled={busy}>{keys.length === 0 ? 'Включить Face ID' : 'Добавить это устройство'}</button></div>
        </>
      )}
      {info && <p className="app-muted" role="status">{info}</p>}
    </section>
  )
}

export function MorePage() {
  async function leave() {
    await (logoutOrders as unknown as Call<{ ok: boolean }>)()
    window.location.href = '/app'
  }

  return (
    <main className="ord-page app-page" dir="ltr" lang="ru">
      <header className="ord-top"><h1>Ещё</h1></header>
      <section className="app-block">
        <h2>Рабочее</h2>
        <ul className="app-links">
          <li><a href="/dishes">Блюда и рецепты<small>Меню сайта, ингредиенты, цены</small></a></li>
          <li><a href="/app/shops">Магазины<small>Список и магазины по умолчанию</small></a></li>
          <li><a href="/kniga">Книга рецептов<small>Русская версия</small></a></li>
          <li><a href="/kniga_germ">Rezeptbuch<small>Немецкая версия</small></a></li>
        </ul>
      </section>
      <PushSettings />
      <PasskeySettings />
      <section className="app-block">
        <h2>Сайт</h2>
        <ul className="app-links">
          <li><a href="https://olivia.kitchen">https://olivia.kitchen<small>Открыть публичный сайт</small></a></li>
        </ul>
      </section>
      <section className="app-block">
        <h2>Установка на iPhone</h2>
        <p className="app-muted">Откройте https://olivia.kitchen/app в Safari, нажмите «Поделиться» и выберите «На экран Домой». Дальше приложение открывается с иконки, без адресной строки.</p>
      </section>
      <section className="app-block"><button type="button" className="ord-secondary" onClick={leave}>Выйти</button></section>
    </main>
  )
}
