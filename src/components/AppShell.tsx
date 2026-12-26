import { useEffect, useState } from 'react'

const tabs = [
  { href: '/app', label: 'Сегодня', match: (path: string) => path === '/app' || path === '/app/', icon: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10' },
  { href: '/app/tasks', label: 'Дела', match: (path: string) => path.startsWith('/app/tasks'), icon: 'M4 6l1.5 1.5L8 5M4 12.5L5.5 14 8 11.5M4 19l1.5 1.5L8 18M12 6.5h8M12 13h8M12 19.5h8' },
  { href: '/orders', label: 'Заявки', match: (path: string) => path.startsWith('/orders'), icon: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7' },
  { href: '/app/shopping', label: 'Закупки', match: (path: string) => path.startsWith('/app/shopping') || path.startsWith('/shopping'), icon: 'M3 4h3l2 11h10l2-8H7M10 20h.01M17 20h.01' },
  { href: '/menus', label: 'Меню', match: (path: string) => path.startsWith('/menus'), icon: 'M7 3v8M5 3v5a2 2 0 004 0V3M7 11v10M16 3c-2 2-3 5-3 8h3v10M16 3v18' },
  { href: '/app/more', label: 'Ещё', match: (path: string) => path.startsWith('/app/more') || path.startsWith('/app/shops') || path.startsWith('/dishes') || path.startsWith('/kniga'), icon: 'M5 12h.01M12 12h.01M19 12h.01' },
]

export function useOnline() {
  const [online, setOnline] = useState(true)
  useEffect(() => {
    setOnline(navigator.onLine)
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}

export function AppTabs({ pathname }: { pathname: string }) {
  const online = useOnline()

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => null)
  }, [])

  return (
    <>
      <div className="app-tabs-spacer" aria-hidden="true" />
      {!online && <div className="app-offline" role="status">Нет сети. Показано сохранённое на телефоне.</div>}
      <nav className="app-tabs" aria-label="Разделы">
        {tabs.map(tab => (
          <a key={tab.href} href={tab.href} className={tab.match(pathname) ? 'active' : ''} aria-current={tab.match(pathname) ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={tab.icon} /></svg>
            <span>{tab.label}</span>
          </a>
        ))}
      </nav>
    </>
  )
}
