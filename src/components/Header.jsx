import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '../lib/router.jsx';
import { LANGS } from '../content';
import { Logo } from './Icons.jsx';

// En-tête de type « grand groupe » : barre fine (Menu + logo à gauche, langue + devis à droite)
// et panneau latéral avec rubriques, sous-rubriques et recherche dans le site.
export default function Header({ t, lang, setLang, path }) {
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState(null);   // clé de la rubrique ouverte dans le panneau
  const [q, setQ] = useState('');
  const [solid, setSolid] = useState(false);
  const panel = useRef();
  const menuBtn = useRef();

  const close = () => { setOpen(false); setLevel(null); setQ(''); };
  useEffect(close, [path, lang]);
  useEffect(() => {
    const onScroll = () => setSolid(scrollY > 40);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    document.body.classList.toggle('no-scroll', open);
    if (open) panel.current?.querySelector('button, a')?.focus();
  }, [open]);
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape' && open) { close(); menuBtn.current?.focus(); } };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);

  const groups = [
    { key: 'services', label: t.nav.services, all: ['/services', t.ui.allServices], links: t.services.map(s => ['/services/' + s.slug, s.name]) },
    { key: 'work', label: t.nav.work, all: ['/work', t.ui.allWork], links: t.work.cases.map(c => ['/work/' + c.slug, c.name]) },
    { key: 'company', label: t.nav.company, links: [['/company', t.nav.about], ['/approach', t.nav.approach], ['/contact', t.nav.contact]] },
  ];
  const current = groups.find(g => g.key === level);

  // Index de recherche : toutes les pages du site, avec leurs textes principaux.
  const index = useMemo(() => [
    ...t.services.map(s => ({ to: '/services/' + s.slug, title: s.name, text: [s.short, s.lead, ...s.offer.flat(), ...s.cases, ...(s.local || [])].join(' ') })),
    ...t.work.cases.map(c => ({ to: '/work/' + c.slug, title: c.name, text: [c.summary, c.sector, c.challenge, ...c.solution].join(' ') })),
    { to: '/approach', title: t.approach.title, text: t.approach.lead + ' ' + t.approach.steps.map(s => s.name + ' ' + s.text).join(' ') },
    { to: '/company', title: t.company.title, text: t.company.story.join(' ') + ' ' + t.company.offices.map(o => o[0]).join(' ') },
    { to: '/contact', title: t.contact.title, text: t.contact.lead },
  ], [t]);
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const results = q.trim().length < 2 ? null
    : index.filter(p => norm(p.title + ' ' + p.text).includes(norm(q.trim()))).slice(0, 8);

  return (
    <header className={'hdr2' + (solid || open ? ' is-solid' : '')}>
      <div className="hdr2-bar theme-dark">
        <div className="container hdr2-in">
          <button ref={menuBtn} type="button" className="hdr2-menu" aria-expanded={open} aria-controls="site-panel" onClick={() => setOpen(true)}>
            <span className="hdr2-burger" aria-hidden="true"><i /><i /><i /></span>
            <span>{t.ui.menu}</span>
          </button>
          <Link to="/" className="hdr2-logo" aria-label="Atlas NéoDig"><Logo /></Link>
          <div className="hdr2-end">
            <LangSwitch lang={lang} setLang={setLang} label={t.ui.language} />
            <Link to="/contact" className="btn btn-primary hdr2-cta">{t.ui.quote}</Link>
          </div>
        </div>
      </div>

      <div className={'panel-veil' + (open ? ' is-on' : '')} onClick={close} aria-hidden="true" />
      <div id="site-panel" ref={panel} className={'panel' + (open ? ' is-on' : '')} role="dialog" aria-modal="true" aria-label={t.ui.menu} hidden={!open}>
        <div className="panel-top theme-dark">
          <button type="button" className="panel-close" onClick={() => { close(); menuBtn.current?.focus(); }}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            <span className="sr">{t.ui.close}</span>
          </button>
          <Link to="/" className="hdr2-logo" aria-label="Atlas NéoDig"><Logo /></Link>
        </div>

        <div className="panel-body">
          {results ? (
            <ul className="panel-list">
              {results.length === 0 && <li className="panel-empty">{t.ui.noResults}</li>}
              {results.map(r => <li key={r.to}><Link to={r.to} className="panel-item">{r.title}<Chev /></Link></li>)}
            </ul>
          ) : current ? (
            <>
              <button type="button" className="panel-back" onClick={() => setLevel(null)}><Chev back />{t.ui.back}</button>
              <p className="panel-heading">{current.label}</p>
              <ul className="panel-list">
                {current.all && <li><Link to={current.all[0]} className="panel-item panel-item-all">{current.all[1]}<Chev /></Link></li>}
                {current.links.map(([to, label]) => <li key={to}><Link to={to} className="panel-item">{label}<Chev /></Link></li>)}
              </ul>
            </>
          ) : (
            <>
              <ul className="panel-list">
                {groups.map(g => (
                  <li key={g.key}><button type="button" className="panel-item" onClick={() => setLevel(g.key)}>{g.label}<Chev /></button></li>
                ))}
              </ul>
              <ul className="panel-list panel-secondary">
                <li><Link to="/approach" className="panel-item">{t.nav.approach}</Link></li>
                <li><Link to="/contact" className="panel-item">{t.nav.contact}</Link></li>
              </ul>
            </>
          )}
        </div>

        <form className="panel-search" role="search" onSubmit={e => e.preventDefault()}>
          <label className="sr" htmlFor="site-search">{t.ui.search}</label>
          <input id="site-search" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t.ui.searchPlaceholder} autoComplete="off" />
          <button type="submit">{t.ui.search}</button>
        </form>
      </div>
    </header>
  );
}

function Chev({ back }) {
  return (
    <svg className={'chev' + (back ? ' chev-back' : '')} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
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
