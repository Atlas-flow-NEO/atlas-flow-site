import { useState } from 'react';
import { Link } from '../lib/router.jsx';
import { EMAIL, OFFICE_MAPS, PHONE, WHATSAPP } from '../config.js';
import { Logo } from './Icons.jsx';
import { LangSwitch } from './Header.jsx';
import { Chev } from './Corp.jsx';

const Down = () => <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>;

// Pied de page de type « grand groupe » en trois bandes :
// 1. « Restons en contact » + boutons ronds de contact ; 2. quatre rubriques (repliables sur mobile) ;
// 3. logo, liens utiles, langue, droits et retour en haut.
export default function Footer({ t, lang, setLang }) {
  const f = t.footer;
  const cols = [
    [f.cols.services, [['/services', t.ui.allServices], ...t.services.map(s => ['/services/' + s.slug, s.name])]],
    [t.nav.work, [['/work', t.work.title], ...t.work.cases.map(c => ['/work/' + c.slug, c.name])]],
    [f.cols.company, [['/company', t.nav.about], ['/approach', t.nav.approach], ['/contact', t.nav.contact]]],
    [t.company.officesTitle, t.company.offices.map(([city], i) => [OFFICE_MAPS[i], city, true])],
  ];
  const circles = [
    EMAIL && ['mailto:' + EMAIL, 'E-mail', <path key="m" d="M3 6h14v9H3zM3 6l7 5 7-5" />],
    PHONE && ['tel:' + PHONE.replace(/\s/g, ''), PHONE, <path key="p" d="M6 3h3l1 4-2 1a9 9 0 004 4l1-2 4 1v3a2 2 0 01-2 2A14 14 0 014 5a2 2 0 012-2z" />],
    WHATSAPP && ['https://wa.me/' + WHATSAPP, 'WhatsApp', <path key="w" d="M4 16l1-3.5A6.5 6.5 0 1110 16.5a6.6 6.6 0 01-3-.8z" />],
  ].filter(Boolean);

  return (
    <footer className="ftr3 theme-dark">
      <div className="ftr3-stay">
        <div className="container ftr3-stay-in">
          <div>
            <h2 className="ftr3-stay-title">{t.ui.stayInTouch}</h2>
            <p>{f.stayText}</p>
          </div>
          <div className="ftr3-actions">
            {circles.length > 0 && (
              <ul className="ftr3-circles" aria-label={f.follow}>
                {circles.map(([href, label, icon]) => (
                  <li key={href}><a href={href} aria-label={label} title={label} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>
                    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">{icon}</svg>
                  </a></li>
                ))}
              </ul>
            )}
            <Link to="/contact" className="btn btn-primary">{t.ui.contactUs}<Chev /></Link>
          </div>
        </div>
      </div>

      <div className="container">
        <nav className="ftr3-cols" aria-label={f.cols.services + ', ' + f.cols.company}>
          {cols.map(([title, links]) => <Col key={title} title={title} links={links} />)}
        </nav>

        <div className="ftr3-bottom">
          <Link to="/" className="ftr3-logo" aria-label="Atlas NéoDig"><Logo /></Link>
          <p className="ftr3-tag">{f.tagline}</p>
          <div className="ftr3-legal">
            {EMAIL && <a href={'mailto:' + EMAIL} dir="ltr">{EMAIL}</a>}
            <Link to="/confidentialite">{t.privacy.link}</Link>
            <LangSwitch lang={lang} setLang={setLang} label={t.ui.language} />
            <span>© {new Date().getFullYear()} Atlas NéoDig. {f.rights}</span>
            <button type="button" className="ftr3-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              {f.backTop}
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 9l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

// Rubrique : liste toujours visible sur grand écran, repliable (fermée par défaut) sur mobile.
function Col({ title, links }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={'ftr3-col' + (open ? ' is-open' : '')}>
      <h3>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{title}<Down /></button>
      </h3>
      <ul>
        {links.map(([to, label, external]) => (
          <li key={to}>{external
            ? <a href={to} target="_blank" rel="noreferrer">{label}</a>
            : <Link to={to}>{label}</Link>}</li>
        ))}
      </ul>
    </div>
  );
}
