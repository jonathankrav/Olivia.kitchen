import { trackWhatsapp } from '@/lib/whatsapp-click'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, MessageCircle } from 'lucide-react'
import { contact, content, galleryPhotos, localPages, sections, type Language, type LocalPageKey } from '@/lib/content'
import { StickyContacts } from '@/components/StickyContacts'
import { rememberScroll, useRestoreScroll } from '@/lib/scroll-position'
import { LanguageHint } from '@/components/LanguageHint'
import { GallerySection } from '@/components/Gallery'
import { AreasSection, FaqSection, KashrutSection, ServicesSection, VideoSection } from '@/components/Sections'

const homePaths: Record<Language, string> = { en: '/en', he: '/', ru: '/ru' }

export function LocalPage({ pageKey, language }: { pageKey: LocalPageKey; language: Language }) {
  const page = localPages[pageKey]
  const copy = page[language]
  const otherPages = (Object.keys(localPages) as LocalPageKey[]).filter(key => key !== pageKey).map(key => localPages[key])
  const heroPhoto = galleryPhotos.find(photo => photo.file === page.heroImage.file)
  const heroAlt = heroPhoto ? heroPhoto.captions[language] : alts[page.heroImage.altIndex ?? 0]
  const home = homePaths[language]
  const text = content[language]
  const alts = sections[language].alts
  useRestoreScroll(language)
  const cuisineKeys = ['israeli', 'italian', 'azerbaijani']
  const whatsappUrl = `https://wa.me/${contact.whatsappNumber.replace(/\D/g, '')}`
  return (
    <div className="site" dir={language === 'he' ? 'rtl' : 'ltr'}>
      <a className="skip-link" href="#main">{text.skip}</a>
      <LanguageHint language={language} paths={page.paths} />
      <header className="header">
        <Link className="brand" to={home} aria-label="Olivia’s Kitchen"><img className="brand-mark" src="/logo.svg" alt="" width="52" height="52" /><span className="brand-text"><span className="brand-name">Olivia’s Kitchen</span><small>{text.slogan}</small></span></Link>
        <div className="header-actions">
          <div className="languages" role="group" aria-label={text.language}>
            {(['en', 'he', 'ru'] as Language[]).map(option => <Link key={option} to={page.paths[option]} resetScroll={false} onClick={rememberScroll} hrefLang={option} lang={option} aria-label={{ en: 'English', he: 'עברית', ru: 'Русский' }[option]} aria-current={language === option ? 'page' : undefined}>{option === 'he' ? 'עב' : option.toUpperCase()}</Link>)}
          </div>
          <Link to={home} hash="contact" className="button header-book">{text.book}<ArrowUpRight size={15} /></Link>
        </div>
      </header>
      <p className="slogan-bar">{text.slogan}</p>

      <main id="main">
        <section className="local-hero section-wrap">
          <div className="local-hero-copy">
            <span className="eyebrow"><span className="small-line" />{copy.eyebrow}</span>
            <h1>{copy.heading}</h1>
            {copy.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            <div className="hero-actions">
              <Link className="button" to={home} hash="contact">{text.book}<ArrowUpRight size={18} /></Link>
              <a className="text-link" href={whatsappUrl} onClick={trackWhatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} />{text.whatsapp}</a>
            </div>
          </div>
          <figure className="local-hero-photo"><img src={`/img/${page.heroImage.file}.webp`} alt={heroAlt} width={page.heroImage.width} height={page.heroImage.height} fetchPriority="high" /></figure>
        </section>

        <ServicesSection language={language} contactHref={`${home}#contact`} />

        <section className="kitchens section-wrap">
          <div className="section-heading"><div><span className="eyebrow">{text.kitchensLabel}</span><h2>{text.kitchensTitle}</h2></div><p>{text.kitchensIntro}</p></div>
          <div className="cuisine-grid">{cuisineKeys.map((key, index) => <article className="cuisine-card" key={key}>
            <Link to={home} hash="contact" className="cuisine-image" aria-label={`${text.book} | ${text.cuisineNames[index]}`}><img src={`/img/${key}.webp`} alt={alts[index + 1]} loading="lazy" width="1120" height="1000" /><span className="cuisine-number">0{index + 1}</span><span className="round-arrow"><ArrowUpRight size={22} /></span></Link>
            <div className="cuisine-title"><h3>{text.cuisineNames[index]}</h3><span>✳</span></div><span className="cuisine-note">{text.cuisineNotes[index]}</span><p>{text.cuisineDescriptions[index]}</p>
          </article>)}</div>
        </section>

        <KashrutSection language={language} />

        <GallerySection language={language} />

        <VideoSection language={language} />
        <AreasSection language={language} />
        <FaqSection language={language} />

        <section className="contacts section-wrap">
          <div className="contacts-heading"><span className="eyebrow">{text.contactsLabel}</span><h2>{text.contactsTitle}</h2><p>{text.contactsText}</p></div>
          <ul className="contacts-list">
            <li><span className="eyebrow">{text.callLabel}</span><a href={`tel:${contact.phoneE164}`} dir="ltr">{contact.phone}</a></li>
            <li><span className="eyebrow">{text.writeLabel}</span><a href={`mailto:${contact.email}`} dir="ltr">{contact.email}</a></li>
            <li><span className="eyebrow">WHATSAPP</span><a href={whatsappUrl} onClick={trackWhatsapp} target="_blank" rel="noopener noreferrer">{text.chatLabel}</a></li>
            <li><span className="eyebrow">{text.areaLabel}</span><span className="contacts-value">{text.areaValue}</span></li>
          </ul>
        </section>

        <section className="local-cta section-wrap">
          <h2>{text.contactTitle}</h2>
          <p>{text.contactText}</p>
          <div className="hero-actions">
            <Link className="button" to={home} hash="contact">{text.send}<ArrowUpRight size={18} /></Link>
            {otherPages.map(other => <Link key={other.paths.en} className="text-link" to={other.paths[language]}>{other[language].linkLabel}<ArrowUpRight size={16} /></Link>)}
          </div>
        </section>
      </main>

      <footer><div className="footer-main"><Link className="brand footer-brand" to={home}><img className="brand-mark" src="/logo.svg" alt="" width="52" height="52" /><span className="brand-text"><span className="brand-name">Olivia’s Kitchen</span><small>{text.slogan}</small></span></Link><p>{text.footer}</p></div><div className="footer-bottom"><span>© {new Date().getFullYear()} {text.rights}</span><span>{text.cuisineNames.join(' · ')}</span><a href={`tel:${contact.phoneE164}`} dir="ltr">{contact.phone}</a><a href={`mailto:${contact.email}`}>{contact.email}</a></div></footer>
      <StickyContacts language={language} paths={page.paths} whatsappUrl={whatsappUrl} />
    </div>
  )
}
