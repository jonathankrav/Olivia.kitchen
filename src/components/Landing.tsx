import { trackWhatsapp } from '@/lib/whatsapp-click'
import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Leaf, Mail, Menu, MessageCircle, Utensils, X } from 'lucide-react'
import { StickyContacts } from '@/components/StickyContacts'
import { rememberScroll, useRestoreScroll } from '@/lib/scroll-position'
import { LanguageHint } from '@/components/LanguageHint'
import { LivePhoto } from '@/components/LivePhoto'
import { isDateFromToday, isEmail, isGuests, isPhone, messageMax, nameMax, todayISO } from '@/lib/form-validation'
import { GallerySection } from '@/components/Gallery'
import type { SiteMenuData } from '@/lib/menu-extras'
import { AreasSection, FaqSection, KashrutSection, MenuSection, MenuVariantsSection, ServicesSection, VideoSection } from '@/components/Sections'
import { contact, content, sections, type Language } from '@/lib/content'
import { notifyRequest, reportMailProblem } from '@/lib/notify'

const cuisineKeys = ['israeli', 'italian', 'azerbaijani']
const imageUrl = (name: string) => `/img/${name}.webp`

function visitOrigin() {
  try {
    const saved = window.sessionStorage.getItem('ok_origin')
    if (saved) return saved
    const params = new URLSearchParams(window.location.search)
    const utm = [params.get('utm_source'), params.get('utm_medium'), params.get('utm_campaign')].filter(Boolean).join(' / ')
    let referrer = ''
    try {
      referrer = document.referrer ? new URL(document.referrer).hostname : ''
    } catch {
      referrer = ''
    }
    const value = utm || referrer || 'прямой заход'
    window.sessionStorage.setItem('ok_origin', value)
    return value
  } catch {
    return ''
  }
}

const languagePaths: Record<Language, string> = { en: '/en', he: '/', ru: '/ru' }

export function Landing({ language, data }: { language: Language; data?: SiteMenuData }) {
  const extras = data?.extras
  const [menuOpen, setMenuOpen] = useState(false)
  const [whatsappNotice, setWhatsappNotice] = useState(false)
  const [formState, setFormState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [siteUrl, setSiteUrl] = useState('')
  const whatsappDialog = useRef<HTMLDialogElement>(null)
  const text = content[language]
  const alts = sections[language].alts
  const direction = language === 'he' ? 'rtl' : 'ltr'

  useRestoreScroll(language)
  const [today, setToday] = useState('')
  useEffect(() => { setToday(todayISO()) }, [])

  function checkField(event: FormEvent<HTMLFormElement>) {
    const field = event.target as HTMLInputElement
    const value = field.value.trim()
    const invalid: Record<string, string | false> = {
      email: !isEmail(value) && text.emailError,
      phone: value !== '' && !isPhone(value) && text.phoneError,
      date: value !== '' && !isDateFromToday(value, todayISO()) && text.dateError,
      guests: value !== '' && !isGuests(value) && text.guestsError,
    }
    if (field.name in invalid) field.setCustomValidity(invalid[field.name] || '')
  }

  useEffect(() => {
    visitOrigin()
  }, [])

  useEffect(() => {
    setSiteUrl(window.location.origin)
  }, [])

  useEffect(() => {
    if (whatsappNotice) whatsappDialog.current?.showModal()
    else whatsappDialog.current?.close()
  }, [whatsappNotice])

  useEffect(() => {
    if (!whatsappNotice) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [whatsappNotice])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (formState === 'sending') return
    const form = event.currentTarget
    const fields: Record<string, unknown> = { ...Object.fromEntries(new FormData(form).entries()), origin: visitOrigin() }
    setFormState('sending')
    try {
      const server = await (notifyRequest as unknown as (options: { data: Record<string, unknown> }) => Promise<{ ok: boolean; mail: boolean }>)({ data: fields }).catch(() => ({ ok: false, mail: false }))
      let delivered = server.ok
      if (!server.mail) {
        try {
          const response = await fetch(`https://formsubmit.co/ajax/${contact.email}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ ...fields, _template: 'table', _captcha: 'false' }),
          })
          const result = await response.json().catch(() => ({}))
          if (!response.ok || String(result.success) !== 'true') throw new Error(`formsubmit: HTTP ${response.status} ${String(result.message ?? '').slice(0, 250)}`)
          delivered = true
        } catch (error) {
          const detail = error instanceof Error ? error.message : String(error)
          void (reportMailProblem as unknown as (options: { data: { detail: string } }) => Promise<unknown>)({ data: { detail } }).catch(() => undefined)
        }
      }
      if (!delivered) throw new Error('Submission failed')
      setFormState('success')
      form.reset()
    } catch {
      setFormState('error')
    }
  }

  const whatsappDigits = contact.whatsappNumber.replace(/\D/g, '')
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent('Hello Olivia, I would love to plan a private dining experience.')}`
    : null

  return (
    <div className="site" dir={direction}>
      <a className="skip-link" href="#main">{text.skip}</a>
      <LanguageHint language={language} paths={languagePaths} />
      <header className="header">
        <a className="brand" href="#" aria-label="Olivia’s Kitchen"><img className="brand-mark" src="/logo.svg" alt="" width="52" height="52" /><span className="brand-text"><span className="brand-name">Olivia’s Kitchen</span><small>{text.slogan}</small></span></a>
        <nav className={menuOpen ? 'navigation is-open' : 'navigation'} aria-label={text.menu}>
          {text.nav.map((label, index) => <a key={label} href={`#${['experience', 'services', 'kitchens', 'gallery', 'contacts'][index]}`} onClick={() => setMenuOpen(false)}>{label}</a>)}
        </nav>
        <div className="header-actions">
          <div className="languages" role="group" aria-label={text.language}>
            {(['en', 'he', 'ru'] as Language[]).map(option => <Link key={option} to={languagePaths[option]} resetScroll={false} onClick={rememberScroll} hrefLang={option} lang={option} aria-label={{ en: 'English', he: 'עברית', ru: 'Русский' }[option]} aria-current={language === option ? 'page' : undefined}>{option === 'he' ? 'עב' : option.toUpperCase()}</Link>)}
          </div>
          <a href="#contact" className="button header-book">{text.book}<ArrowUpRight size={15} /></a>
          <button className="menu-toggle icon-button" aria-label={text.menu} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        </div>
      </header>
      <p className="slogan-bar">{text.slogan}</p>

      <main id="main">
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow"><span className="small-line" />{text.eyebrow}</span>
            <h1>{text.hero[0]}<br /><em>{text.hero[1]}</em></h1>
            <p>{text.intro}</p>
            <div className="hero-actions"><a className="button" href="#contact">{text.book}<ArrowUpRight size={18} /></a><a className="text-link" href="#kitchens">{text.explore}<ArrowRight size={16} /></a></div>
            <a className="scroll-note" href="#experience"><span><ArrowDown size={17} /></span>{text.scroll}</a>
          </div>
          <div className="hero-visual">
            <img src={imageUrl('hero')} alt={alts[0]} fetchPriority="high" width="1600" height="1143" />
            <LivePhoto className="live-wrap" photo={imageUrl('hero')} depth="/img/hero-depth.jpg" />
            <div className="photo-label"><span className="star-flower">✳</span><span>{text.photoNote}</span></div>
            <div className="hero-stamp"><Utensils size={22} strokeWidth={1.2} /><span>{text.stamp[0]}<br />{text.stamp[1]}</span></div>
          </div>
        </section>

        <div className="values-strip">{text.ribbon.map((value, index) => <span key={value}>{index === 0 ? <Leaf size={17} /> : <span className="value-star">✧</span>}{value}</span>)}</div>

        <section id="experience" className="experience section-wrap">
          <figure className="experience-portrait"><img src={imageUrl('olivia-portrait')} srcSet={`${imageUrl('olivia-portrait-sm')} 480w, ${imageUrl('olivia-portrait')} 900w`} sizes="(max-width: 760px) 80vw, 360px" alt={text.portraitAlt} width="900" height="1200" loading="lazy" decoding="async" /></figure>
          <div className="experience-heading"><span className="eyebrow">{text.experienceLabel}</span><h2>{text.experienceTitle}</h2></div>
          <div className="experience-copy"><p>{text.experienceText}</p><p className="experience-end">{text.experienceEnd}</p><span className="signature">{text.signature}</span></div>
        </section>

        <ServicesSection language={language} />

        <section id="kitchens" className="kitchens section-wrap">
          <div className="section-heading"><div><span className="eyebrow">{text.kitchensLabel}</span><h2>{text.kitchensTitle}</h2></div><p>{text.kitchensIntro}</p></div>
          <div className="cuisine-grid">{cuisineKeys.map((key, index) => <article className="cuisine-card" key={key}>
            <a href="#contact" className="cuisine-image" aria-label={`${text.book} | ${text.cuisineNames[index]}`}><img src={imageUrl(key)} alt={alts[index + 1]} loading="lazy" width="1120" height="1000" /><span className="cuisine-number">0{index + 1}</span><span className="round-arrow"><ArrowUpRight size={22} /></span></a>
            <div className="cuisine-title"><h3>{text.cuisineNames[index]}</h3><span>✳</span></div><span className="cuisine-note">{text.cuisineNotes[index]}</span><p>{text.cuisineDescriptions[index]}</p>
          </article>)}</div>
        </section>

        <MenuSection language={language} extras={extras} />

        <MenuVariantsSection language={language} variants={data?.variants ?? []} extras={extras} translations={data?.translations ?? {}} />

        <KashrutSection language={language} />

        <GallerySection language={language} />

        <VideoSection language={language} />

        <AreasSection language={language} />
        <FaqSection language={language} />

        <section id="contact" className="contact-section section-wrap">
          <div className="contact-copy"><span className="eyebrow">{text.contactLabel}</span><h2>{text.contactTitle}</h2><p>{text.contactText}</p><div className="contact-email"><span className="eyebrow">{text.emailLabel}</span><a href={`mailto:${contact.email}`}>{contact.email}<ArrowUpRight size={20} /></a></div>
            {whatsappUrl ? <a className="whatsapp-link" href={whatsappUrl} onClick={trackWhatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={19} />{text.whatsapp}<ArrowUpRight size={15} /></a> : <button className="whatsapp-link" onClick={() => setWhatsappNotice(true)}><MessageCircle size={19} />{text.whatsapp}<ArrowUpRight size={15} /></button>}
            <span className="contact-flower" aria-hidden="true">✳</span>
          </div>
          <div className="form-panel">
            {formState === 'success' ? <div className="form-success" role="status"><span className="success-icon"><Check size={30} /></span><h3>{text.success}</h3><p>{text.successText}</p><button className="button" onClick={() => setFormState('idle')}>{text.another}<ArrowRight size={17} /></button></div> : <form onSubmit={handleSubmit} onInput={checkField} onChange={checkField}>
              <input type="hidden" name="language" value={language} /><input type="hidden" name="_subject" value="New private dining inquiry: Olivia Kitchen" />
              <div hidden><label>Leave this empty<input name="_honey" tabIndex={-1} autoComplete="off" /></label></div>
              <div className="form-grid">
                <label>{text.name}<span className="required">*</span><input name="name" autoComplete="name" placeholder={text.namePlaceholder} required minLength={2} maxLength={nameMax} /></label>
                <label>{text.email}<span className="required">*</span><input type="email" name="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} pattern="[^\s@]+@[^\s@]+\.[^\s@]{2,}" dir="ltr" /></label>
                <label>{text.phone}<small>({text.optional})</small><input type="tel" name="phone" autoComplete="tel" inputMode="tel" placeholder={text.phonePlaceholder} maxLength={20} dir="ltr" /></label>
                <label>{text.date}<small>({text.optional})</small><input type="date" name="date" min={today || undefined} /></label>
                <label>{text.guests}<small>({text.optional})</small><input type="number" name="guests" min="1" max="999" step="1" inputMode="numeric" placeholder="8" /></label>
                <label>{text.cuisine}<select name="cuisine" defaultValue="inspiration"><option value="inspiration">{text.choose}</option>{text.cuisineNames.map((name, index) => <option value={cuisineKeys[index]} key={name}>{name}</option>)}</select></label>
                <label className="full-width">{text.message}<textarea name="message" rows={4} placeholder={text.messagePlaceholder} maxLength={messageMax} /></label>
              </div>
              {formState === 'error' && <p className="form-error" role="alert">{text.error}</p>}
              <button type="submit" className="button submit-button" disabled={formState === 'sending'}>{formState === 'sending' ? text.sending : text.send}<ArrowUpRight size={19} /></button>
              <p className="privacy-note">{text.privacy}</p>
            </form>}
          </div>
        </section>
        <section id="contacts" className="contacts section-wrap">
          <div className="contacts-heading"><span className="eyebrow">{text.contactsLabel}</span><h2>{text.contactsTitle}</h2><p>{text.contactsText}</p></div>
          <ul className="contacts-list">
            <li><span className="eyebrow">{text.callLabel}</span><a href={`tel:${contact.phoneE164}`} dir="ltr">{contact.phone}</a></li>
            <li><span className="eyebrow">{text.writeLabel}</span><a href={`mailto:${contact.email}`} dir="ltr">{contact.email}</a></li>
            <li><span className="eyebrow">WHATSAPP</span>{whatsappUrl ? <a href={whatsappUrl} onClick={trackWhatsapp} target="_blank" rel="noopener noreferrer">{text.chatLabel}</a> : <button onClick={() => setWhatsappNotice(true)}>{text.chatLabel}</button>}</li>
            <li><span className="eyebrow">{text.areaLabel}</span><span className="contacts-value">{text.areaValue}</span></li>
          </ul>
        </section>
      </main>

      <footer><div className="footer-main"><a className="brand footer-brand" href="#"><img className="brand-mark" src="/logo.svg" alt="" width="52" height="52" /><span className="brand-text"><span className="brand-name">Olivia’s Kitchen</span><small>{text.slogan}</small></span></a><p>{text.footer}</p><a className="back-top" href="#" aria-label={text.top}><ArrowUpRight size={23} /></a></div><div className="footer-bottom"><span>© {new Date().getFullYear()} {text.rights}</span><span>{text.cuisineNames.join(' · ')}</span><a href={`tel:${contact.phoneE164}`} dir="ltr">{contact.phone}</a><a href={`mailto:${contact.email}`} dir="ltr">{contact.email}</a></div></footer>
      <StickyContacts language={language} paths={languagePaths} whatsappUrl={whatsappUrl || '#contacts'} />

      <dialog ref={whatsappDialog} className="contact-dialog" onCancel={() => setWhatsappNotice(false)} onClick={event => { if (event.target === event.currentTarget) setWhatsappNotice(false) }} aria-labelledby="whatsapp-title"><button autoFocus className="dialog-close icon-button" aria-label={text.close} onClick={() => setWhatsappNotice(false)}><X /></button><MessageCircle size={32} /><h3 id="whatsapp-title">{text.whatsapp}</h3><p>{text.whatsappUnavailable}</p><a href={`mailto:${contact.email}`} className="button"><Mail size={18} />{contact.email}</a><a className="share-link" href={`https://wa.me/?text=${encodeURIComponent(`Olivia’s Kitchen | Israeli, Italian & Caucasian private dining. ${siteUrl}`)}`} target="_blank" rel="noopener noreferrer">{text.share}<ArrowUpRight size={16} /></a></dialog>
    </div>
  )
}
