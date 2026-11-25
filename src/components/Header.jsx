import { useEffect, useRef, useState } from 'react';
import { Link } from '../lib/router.jsx';
import { LANGS } from '../content';
import { EMAIL } from '../config.js';
import { Arrow, Chevron, Logo, Plus, ServiceIcon } from './Icons.jsx';

// En-tête : barre utilitaire, navigation principale avec méga-menu, tiroir mobile.
export default function Header({ t, lang, setLang, path }) {
  const [open, setOpen] = useState(null);       // 'services' | 'company' | null
  const [drawer, setDrawer] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const timer = useRef();
  const root = useRef();

  useEffect(() => { setOpen(null); setDrawer(false); }, [path, lang]);

  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 8);
    const onKey = e => { if (e.key === 'Escape') { setOpen(null); setDrawer(false); } };
    const onDown = e => { if (root.current && !root.current.contains(e.target)) setOpen(null); };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('keydown', onKey);
    addEventListener('pointerdown', onDown);
    return () => { removeEventListener('scroll', onScroll); removeEventListener('keydown', onKey); removeEventListener('pointerdown', onDown); };
  }, []);

  useEffect(() => { document.body.classList.toggle('no-scroll', drawer); }, [drawer]);

  // Survol à la souris avec un léger délai pour ne pas fermer en traversant l'espace vide.
  const hover = id => ({
    onPointerEnter: e => { if (e.pointerType !== 'mouse') return; clearTimeout(timer.current); setOpen(id); },
    onPointerLeave: e => { if (e.pointerType !== 'mouse') return; timer.current = setTimeout(() => setOpen(o => (o === id ? null : o)), 160); },
  });

  const section = path.split('/')[1] || '';
  const active = id => section === id || (id === 'company' && section === 'company');

  const companyLinks = [
    ['/company', t.nav.about],
    ['/approach', t.nav.approach],
    ['/contact', t.nav.contact],
  ];

  return (
    <header ref={root} className={'hdr theme-dark' + (scrolled ? ' is-scrolled' : '') + (open ? ' is-open' : '')}>
      <div className="hdr-util">
        <div className="container hdr-util-in">
          <span>{t.ui.offices}</span>
          <div className="hdr-util-end">
            {EMAIL && <a href={'mailto:' + EMAIL} dir="ltr">{EMAIL}</a>}
            <LangSwitch lang={lang} setLang={setLang} label={t.ui.language} />
          </div>
        </div>
      </div>

      <div className="container hdr-bar">
        <Link to="/" className="hdr-logo" aria-label="Atlas NéoDig"><Logo /></Link>

        <nav className="hdr-nav" aria-label="Principal">
          <ul>
            <li {...hover('services')}>
              <button type="button" className={'hdr-link' + (active('services') ? ' is-active' : '')} aria-expanded={open === 'services'} aria-controls="mega-services" onClick={() => setOpen(open === 'services' ? null : 'services')}>
                {t.nav.services}<Chevron />
              </button>
            </li>
            <li><Link to="/work" className={'hdr-link' + (active('work') ? ' is-active' : '')} aria-current={section === 'work' ? 'page' : undefined}>{t.nav.work}</Link></li>
            <li><Link to="/approach" className={'hdr-link' + (active('approach') ? ' is-active' : '')} aria-current={section === 'approach' ? 'page' : undefined}>{t.nav.approach}</Link></li>
            <li {...hover('company')}>
              <button type="button" className={'hdr-link' + (active('company') ? ' is-active' : '')} aria-expanded={open === 'company'} aria-controls="mega-company" onClick={() => setOpen(open === 'company' ? null : 'company')}>
                {t.nav.company}<Chevron />
              </button>
            </li>
          </ul>
        </nav>

        <div className="hdr-actions">
          <Link to="/contact" className="hdr-link hdr-contact">{t.nav.contact}</Link>
          <Link to="/contact" className="btn btn-primary hdr-cta">{t.ui.start}</Link>
          <button type="button" className="hdr-burger" aria-expanded={drawer} aria-controls="drawer" onClick={() => setDrawer(!drawer)}>
            <span className="sr">{drawer ? t.ui.close : t.ui.menu}</span>
            <span className="burger-lines" aria-hidden="true"><i /><i /></span>
          </button>
        </div>
      </div>

      {/* Méga-menu : expertises */}
      <div id="mega-services" className={'mega' + (open === 'services' ? ' is-visible' : '')} {...hover('services')} hidden={open !== 'services'}>
        <div className="container mega-in">
          <div className="mega-intro">
            <p className="label">{t.nav.services}</p>
            <p className="mega-lead">{t.mega.servicesLead}</p>
            <Link to="/services" className="link-arrow">{t.ui.allServices}<Arrow /></Link>
          </div>
          <ul className="mega-services">
            {t.services.map(s => (
              <li key={s.slug}>
                <Link to={'/services/' + s.slug} className="mega-item">
                  <span className="mega-ico"><ServiceIcon slug={s.slug} size={24} /></span>
                  <span className="mega-name">{s.name}</span>
                  <span className="mega-desc">{s.short}</span>
                </Link>
              </li>
            ))}
          </ul>
          <aside className="mega-feature">
            <p className="label">{t.mega.featureLabel}</p>
            <p className="mega-feature-title">{t.mega.featureTitle}</p>
            <p className="mega-feature-text">{t.mega.featureText}</p>
            <Link to="/contact" className="link-arrow">{t.cta.btn}<Arrow /></Link>
          </aside>
        </div>
      </div>

      {/* Méga-menu : entreprise */}
      <div id="mega-company" className={'mega' + (open === 'company' ? ' is-visible' : '')} {...hover('company')} hidden={open !== 'company'}>
        <div className="container mega-in mega-in-company">
          <div className="mega-intro">
            <p className="label">{t.nav.company}</p>
            <p className="mega-lead">{t.mega.companyLead}</p>
          </div>
          <ul className="mega-links">
            {companyLinks.map(([to, label]) => (
              <li key={to}><Link to={to} className="mega-link">{label}<Arrow /></Link></li>
            ))}
          </ul>
          <aside className="mega-feature">
            <p className="label">{t.company.officesTitle}</p>
            {t.company.offices.map(([city, country]) => <p key={city} className="mega-office"><strong>{city}</strong> <span>{country}</span></p>)}
          </aside>
        </div>
      </div>

      {/* Tiroir mobile */}
      <div id="drawer" className={'drawer' + (drawer ? ' is-visible' : '')} hidden={!drawer}>
        <nav className="container drawer-in" aria-label="Mobile">
          <Accordion label={t.nav.services}>
            <Link to="/services">{t.ui.allServices}</Link>
            {t.services.map(s => <Link key={s.slug} to={'/services/' + s.slug}>{s.name}</Link>)}
          </Accordion>
          <Link to="/work" className="drawer-top">{t.nav.work}</Link>
          <Link to="/approach" className="drawer-top">{t.nav.approach}</Link>
          <Accordion label={t.nav.company}>
            {companyLinks.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
          </Accordion>
          <Link to="/contact" className="drawer-top">{t.nav.contact}</Link>
          <div className="drawer-foot">
            <Link to="/contact" className="btn btn-primary btn-block">{t.ui.start}<Arrow /></Link>
            <LangSwitch lang={lang} setLang={setLang} label={t.ui.language} />
          </div>
        </nav>
      </div>
    </header>
  );
}

function Accordion({ label, children }) {
  const [on, setOn] = useState(false);
  return (
    <div className={'acc' + (on ? ' is-on' : '')}>
      <button type="button" className="drawer-top acc-btn" aria-expanded={on} onClick={() => setOn(!on)}>{label}<Plus /></button>
      <div className="acc-panel" hidden={!on}>{children}</div>
    </div>
  );
}

export function LangSwitch({ lang, setLang, label }) {
  return (
    <div className="lang" role="group" aria-label={label}>
      {LANGS.map(([code, short, full]) => (
        <button key={code} type="button" lang={code} aria-pressed={lang === code} title={full} onClick={() => setLang(code)}>{short}</button>
      ))}
    </div>
  );
}
