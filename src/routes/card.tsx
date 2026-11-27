import { useEffect } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { contact } from '@/lib/content'

export const Route = createFileRoute('/card')({
  head: () => ({
    meta: [
      { title: "Olivia's Kitchen · контакт" },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: CardPage,
})

const vcardUrl = '/olivia.vcf'

function CardPage() {
  useEffect(() => {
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
        <small className="card-kicker">PRIVATE CHEF · HAIFA & NORTH</small>
        <h1>Olivia&apos;s Kitchen</h1>
        <p className="card-line">Вы приглашаете гостей. Я добавляю вкус.</p>
        <a className="button card-button" href={vcardUrl} download="Olivia.vcf">
          <span>Добавить в контакты</span>
          <span dir="rtl">הוספה לאנשי קשר</span>
          <span>Add to contacts</span>
        </a>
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
