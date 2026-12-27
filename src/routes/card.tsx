import { useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { contact } from '@/lib/content'

export const Route = createFileRoute('/card')({
  head: () => ({
    meta: [
      { title: "Olivia's Kitchen · איש קשר" },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: CardPage,
})

const vcardUrl = '/olivia.vcf'

function CardPage() {
  const [android, setAndroid] = useState(false)

  useEffect(() => {
    if (/android/i.test(navigator.userAgent)) {
      setAndroid(true)
      return
    }
    try {
      if (sessionStorage.getItem('vcard-opened')) return
      sessionStorage.setItem('vcard-opened', '1')
    } catch {
      return
    }
    const timer = window.setTimeout(() => {
      window.location.href = vcardUrl
    }, 900)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <main className="card-page">
      <div className="card-box">
        <span className="card-brand">Olivia<span className="brand-dot">.</span></span>
        <small className="card-kicker">שף פרטי מחיפה ועד נתניה ובצפון</small>
        <h1>Olivia&apos;s Kitchen</h1>
        <p className="card-line">אתם מביאים את האנשים. אני אביא את הטעם.</p>
        <a className="button card-button" href={vcardUrl}>
          <span>הוספה לאנשי קשר</span>
          <span dir="ltr">Добавить в контакты · Add to contacts</span>
        </a>
        {android && (
          <p className="card-hint">
            <span>לאחר ההורדה לחצו על «פתיחה» ואז על «שמירה»</span>
            <span dir="ltr">После загрузки нажмите «Открыть», затем «Сохранить»</span>
          </p>
        )}
        <ul className="card-list">
          <li><a href={`tel:${contact.phoneE164}`}>{contact.phone}</a></li>
          <li dir="ltr">email:&nbsp;<a href={`mailto:${contact.email}`}>{contact.email}</a></li>
          <li><a href="https://olivia.kitchen">https://olivia.kitchen</a></li>
          <li><a href="https://www.facebook.com/olivia.kitchen.il" target="_blank" rel="noopener noreferrer">Facebook</a></li>
        </ul>
      </div>
    </main>
  )
}
