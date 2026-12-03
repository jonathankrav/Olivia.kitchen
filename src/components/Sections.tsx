import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight, Volume2 } from 'lucide-react'
import { sections, videoClips, type Language } from '@/lib/content'
import type { CustomDish } from '@/lib/dishes-types'
import { kashrutLevels, kashrutTypes, type MenuKashrut, type PublicVariant, type Translation } from '@/lib/menus-types'

export function ServicesSection({ language, contactHref = '#contact' }: { language: Language; contactHref?: string }) {
  const { services } = sections[language]
  return (
    <section id="services" className="services section-wrap">
      <div className="services-top">
        <div><span className="eyebrow">{services.label}</span><h2>{services.title}</h2></div>
        <div className="services-lead"><p>{services.intro}</p><div className="services-count"><strong>{services.guests[0]}</strong><span>{services.guests[1]}</span></div></div>
      </div>
      <div className="services-groups">{services.groups.map((group, index) => <div className="services-group" key={group.title}>
        <span className="services-index">0{index + 1}</span>
        <h3>{group.title}</h3>
        <ul>{group.items.map(item => <li key={item.title}><strong>{item.title}</strong><p>{item.text}</p></li>)}</ul>
      </div>)}</div>
      <div className="services-cta"><p>{services.note}</p><a className="button" href={contactHref}>{services.button}<ArrowRight size={17} /></a></div>
    </section>
  )
}

function VideoClip({ clip, language }: { clip: (typeof videoClips)[number]; language: Language }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)
  const { video } = sections[language]
  const enableSound = () => {
    const el = ref.current
    if (!el) return
    el.muted = false
    if (el.ended) el.currentTime = 0
    el.play().catch(() => undefined)
  }
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.6) { if (el.currentTime === 0) el.play().catch(() => undefined) } else if (!el.paused) el.pause()
    }, { threshold: [0, 0.6] })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return (
    <figure className="video-card">
      <div className="video-frame">
        <video ref={ref} controls muted playsInline onVolumeChange={event => setMuted(event.currentTarget.muted || event.currentTarget.volume === 0)} preload="metadata" poster={`/video/${clip.poster}.webp`} width={clip.width} height={clip.height} aria-label={clip.captions[language]}>
          <source src={`/video/${clip.file}.mp4`} type="video/mp4" />
        </video>
        {muted && <button type="button" className="video-sound" onClick={enableSound}><Volume2 size={17} />{video.sound}</button>}
      </div>
      <figcaption><span>{clip.captions[language]}</span><small>{video.duration}</small></figcaption>
    </figure>
  )
}

export function VideoSection({ language }: { language: Language }) {
  const { video } = sections[language]
  return (
    <section id="video" className="video-section">
      <div className="section-wrap">
        <div className="section-heading"><div><span className="eyebrow">{video.label}</span><h2>{video.title}</h2></div><p>{video.intro}</p></div>
        <div className="video-grid">{videoClips.map(clip => <VideoClip key={clip.file} clip={clip} language={language} />)}</div>
      </div>
    </section>
  )
}

export function KashrutSection({ language }: { language: Language }) {
  const { kashrut } = sections[language]
  return (
    <section id="kashrut" className="kashrut section-wrap">
      <div className="section-heading"><div><span className="eyebrow">{kashrut.label}</span><h2>{kashrut.title}</h2></div><p>{kashrut.intro}</p></div>
      <div className="info-grid">{kashrut.options.map(option => <article className="info-card" key={option.title}><h3>{option.title}</h3><p>{option.text}</p></article>)}</div>
    </section>
  )
}

export function MenuSection({ language, extras = [] }: { language: Language; extras?: CustomDish[] }) {
  const { menu: baseMenu } = sections[language]
  const menu = { ...baseMenu, categories: baseMenu.categories.map((category, index) => ({ ...category, items: [...category.items, ...extras.filter(dish => dish.category === index).map(dish => dish[language] || dish.ru)] })) }
  const [active, setActive] = useState(0)
  return (
    <section id="menu" className="menu-section section-wrap">
      <div className="section-heading"><div><span className="eyebrow">{menu.label}</span><h2>{menu.title}</h2></div><p>{menu.intro}</p></div>
      <div className="menu-tabs" role="group" aria-label={menu.label}>{menu.categories.map((category, index) => <button key={category.title} type="button" aria-pressed={active === index} className={active === index ? 'active' : ''} onClick={() => setActive(index)}>{category.title}</button>)}</div>
      {menu.categories.map((category, index) => <div className="menu-panel" key={category.title} hidden={active !== index}>
        <h3>{category.title}</h3>
        <ul className="menu-list">{category.items.map(item => <li key={item}>{item}</li>)}</ul>
      </div>)}
    </section>
  )
}

const variantText: Record<Language, {
  label: string; title: string; intro: string; all: string; anyKashrut: string; kinds: Record<'buffet' | 'full', string>
  venues: Record<string, string>; types: Record<string, string>; levels: Record<string, string>; price: (value: string) => string; note: string; request: string; dishes: string
}> = {
  ru: {
    label: 'ГОТОВЫЕ МЕНЮ', title: 'Варианты меню\nдля вашего события.', intro: 'Выберите формат и место. Любой вариант я подстрою под ваших гостей.', all: 'Все', anyKashrut: 'Любой кашрут',
    kinds: { buffet: 'Фуршет', full: 'Полное меню' }, venues: {}, types: { meat: 'Мясное', dairy: 'Молочное', nonkosher: 'Некошерное' }, levels: { kosher: 'кошерное', style: 'кошер-стайл' },
    price: value => `от ${value} ₪ за человека`, note: 'Итоговая цена зависит от числа гостей и даты.', request: 'Запросить это меню', dishes: 'позиций',
  },
  en: {
    label: 'READY MENUS', title: 'Menu options\nfor your event.', intro: 'Pick a format and a place. I will tune any option to your guests.', all: 'All', anyKashrut: 'Any kashrut',
    kinds: { buffet: 'Buffet', full: 'Full menu' }, venues: { 'Лофты': 'Lofts', 'Виллы': 'Villas', 'Квартиры': 'Apartments', 'Пикники': 'Picnics' }, types: { meat: 'Meat', dairy: 'Dairy', nonkosher: 'Non-kosher' }, levels: { kosher: 'kosher', style: 'kosher-style' },
    price: value => `from ${value} ₪ per guest`, note: 'The final price depends on the number of guests and the date.', request: 'Request this menu', dishes: 'dishes',
  },
  he: {
    label: 'תפריטים מוכנים', title: 'אפשרויות תפריט\nלאירוע שלכם.', intro: 'בחרו סוג כיבוד ומקום. כל אפשרות אתאים לאורחים שלכם.', all: 'הכל', anyKashrut: 'כל כשרות',
    kinds: { buffet: 'כיבוד קל', full: 'תפריט מלא' }, venues: { 'Лофты': 'לופטים', 'Виллы': 'וילות', 'Квартиры': 'דירות', 'Пикники': 'פיקניקים' }, types: { meat: 'בשרי', dairy: 'חלבי', nonkosher: 'לא כשר' }, levels: { kosher: 'כשר', style: 'כשר סטייל' },
    price: value => `החל מ־${value} ₪ לאורח`, note: 'המחיר הסופי תלוי במספר האורחים ובמועד.', request: 'לבקש תפריט זה', dishes: 'מנות',
  },
}

export function MenuVariantsSection({ language, variants, extras = [], translations = {} }: { language: Language; variants: PublicVariant[]; extras?: CustomDish[]; translations?: Record<string, Translation> }) {
  const t = variantText[language]
  const [kind, setKind] = useState<'buffet' | 'full' | null>(null)
  const [venue, setVenue] = useState<string | null>(null)
  const [kashrut, setKashrut] = useState<string | null>(null)
  if (variants.length === 0) return null
  const dishNames = new Map<string, string>()
  sections.ru.menu.categories.forEach((category, index) => category.items.forEach((item, position) => dishNames.set(item, sections[language].menu.categories[index]?.items[position] ?? item)))
  extras.forEach(dish => dishNames.set(dish.ru, dish[language] || dish.ru))
  const word = (term: string) => dishNames.get(term) ?? (language === 'ru' ? term : translations[term]?.[language]) ?? term
  const tagWord = (term: string) => t.venues[term] ?? (language === 'ru' ? term : translations[term]?.[language]) ?? term
  const kinds = (['buffet', 'full'] as const).filter(id => variants.some(variant => variant.kind === id))
  const activeKind = kind && kinds.includes(kind) ? kind : kinds[0]
  const ofKind = variants.filter(variant => variant.kind === activeKind)
  const venues = ofKind.flatMap(variant => variant.tags).filter((tag, index, all) => all.indexOf(tag) === index)
  const types = kashrutTypes.filter(type => ofKind.some(variant => variant.kashrut.some(entry => entry.type === type.id)))
  const shown = ofKind.filter(variant => (venue === null || variant.tags.includes(venue)) && (kashrut === null || variant.kashrut.some(entry => entry.type === kashrut)))
  const kashrutLine = (entry: MenuKashrut) => {
    const levels = entry.type === 'nonkosher' ? [] : kashrutLevels.filter(level => entry.levels.includes(level.id)).map(level => t.levels[level.id])
    return levels.length > 0 ? `${t.types[entry.type]} · ${levels.join(' / ')}` : t.types[entry.type]
  }
  return (
    <section id="menu-variants" className="menu-variants section-wrap">
      <div className="section-heading"><div><span className="eyebrow">{t.label}</span><h2>{t.title}</h2></div><p>{t.intro}</p></div>
      {kinds.length > 1 && <div className="menu-tabs" role="group" aria-label={t.label}>{kinds.map(id => <button key={id} type="button" aria-pressed={activeKind === id} className={activeKind === id ? 'active' : ''} onClick={() => { setKind(id); setVenue(null); setKashrut(null) }}>{t.kinds[id]}</button>)}</div>}
      {(venues.length > 1 || types.length > 1) && (
        <div className="mv-filters">
          {venues.length > 1 && <div className="mv-chips"><button type="button" aria-pressed={venue === null} onClick={() => setVenue(null)}>{t.all}</button>{venues.map(item => <button key={item} type="button" aria-pressed={venue === item} onClick={() => setVenue(venue === item ? null : item)}>{tagWord(item)}</button>)}</div>}
          {types.length > 1 && <div className="mv-chips"><button type="button" aria-pressed={kashrut === null} onClick={() => setKashrut(null)}>{t.anyKashrut}</button>{types.map(item => <button key={item.id} type="button" aria-pressed={kashrut === item.id} onClick={() => setKashrut(kashrut === item.id ? null : item.id)}>{t.types[item.id]}</button>)}</div>}
        </div>
      )}
      <div className="mv-grid">
        {shown.map(variant => (
          <details className="mv-card" key={variant.id}>
            <summary>
              <span className="mv-name">{variant.name[language]}</span>
              <span className="mv-tags">{variant.kashrut.map(entry => <em className="mv-kashrut" key={entry.type}>{kashrutLine(entry)}</em>)}{variant.tags.map(tag => <em key={tag}>{tagWord(tag)}</em>)}</span>
              <span className="mv-meta">{variant.dishes.length} {t.dishes}{variant.fromPrice !== null ? ` · ${t.price(String(variant.fromPrice))}` : ''}</span>
            </summary>
            <ul className="mv-dishes">{variant.dishes.map(dish => <li key={dish}>{word(dish)}</li>)}</ul>
            {variant.fromPrice !== null && <p className="mv-note">{t.note}</p>}
            <a className="button mv-request" href="#contact">{t.request}<ArrowUpRight size={15} /></a>
          </details>
        ))}
      </div>
    </section>
  )
}

export function AreasSection({ language }: { language: Language }) {
  const { areas } = sections[language]
  return (
    <section id="areas" className="areas section-wrap">
      <div className="section-heading"><div><span className="eyebrow">{areas.label}</span><h2>{areas.title}</h2></div><p>{areas.text}</p></div>
      <ul className="area-list">{areas.cities.map(city => <li key={city}>{city}</li>)}</ul>
      {areas.links.length > 0 && <div className="area-links">{areas.links.map(link => <Link className="text-link" key={link.to} to={link.to}>{link.label}<ArrowUpRight size={16} /></Link>)}</div>}
    </section>
  )
}

export function FaqSection({ language }: { language: Language }) {
  const { faq } = sections[language]
  return (
    <section id="faq" className="faq section-wrap">
      <div className="section-heading"><div><span className="eyebrow">{faq.label}</span><h2>{faq.title}</h2></div></div>
      <div className="faq-list">{faq.items.map(item => <details className="faq-item" key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}</div>
    </section>
  )
}
