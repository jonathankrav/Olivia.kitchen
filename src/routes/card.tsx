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

// Android: открывает «Создать контакт» с заполненными полями (Chrome понимает intent://).
// Если приложения для контактов нет, браузер откроет файл визитки.
function androidIntentUrl(phone: string, email: string) {
  const e = encodeURIComponent
  return (
    'intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.dir/contact;' +
    `S.name=${e('Olivia')};S.company=${e("Olivia's Kitchen")};S.job_title=${e('שף פרטי')};` +
    `S.phone=${e(phone)};S.email=${e(email)};S.notes=${e('https://olivia.kitchen')};` +
    `S.browser_fallback_url=${e('https://olivia.kitchen' + vcardUrl)};end`
  )
}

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
        <small className="card-kicker">שף פרטי בחיפה ובצפון</small>
        <h1>Olivia&apos;s Kitchen</h1>
        <p className="card-line">אתם מביאים את האנשים. אני אביא את הטעם.</p>
        <a
          className="button card-button"
          href={android ? androidIntentUrl(contact.phoneE164.replace(/^tel:/, ''), contact.email) : vcardUrl}
        >
          <span>הוספה לאנשי קשר</span>
          <span dir="ltr">Добавить в контакты · Add to contacts</span>
        </a>
        {android && (
          <a className="card-alt" href={vcardUrl}>
            vCard (+ logo)
          </a>
        )}
        <ul className="card-list">
          <li><a href={`tel:${contact.phoneE164}`}>{contact.phone}</a></li>
          <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
          <li><a href="https://olivia.kitchen">https://olivia.kitchen</a></li>
          <li><a href="https://www.facebook.com/olivia.kitchen.il" target="_blank" rel="noopener noreferrer">Facebook</a></li>
        </ul>
      </div>
    </main>
  )
}
