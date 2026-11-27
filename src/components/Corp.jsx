import { useRef } from 'react';
import { Link } from '../lib/router.jsx';
import { OFFICE_PHOTOS, Photo } from '../lib/photos.jsx';
import { OFFICE_MAPS } from '../config.js';
import { ServiceIcon } from './Icons.jsx';

// Briques communes du style « grand groupe », utilisées par toutes les pages.

export function Chev({ back }) {
  return (
    <svg className={'chev' + (back ? ' chev-back' : '')} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Titre de section : petit surtitre, titre fin, trait court.
export function Head({ eyebrow, title }) {
  return (
    <div className="c-head">
      {eyebrow && <p className="c-eyebrow">{eyebrow}</p>}
      <h2 className="c-title">{title}</h2>
      <span className="c-bar" aria-hidden="true" />
    </div>
  );
}

// Section standard. tone : '' (blanc), 'grey', 'navy'.
export function Sec({ eyebrow, title, tone = '', children, id }) {
  return (
    <section id={id} className={'c-sec' + (tone === 'grey' ? ' c-grey' : '') + (tone === 'navy' ? ' c-navy theme-dark' : '')}>
      <div className="container">
        {title && <Head eyebrow={eyebrow} title={title} />}
        {children}
      </div>
    </section>
  );
}

// Motif de points en vagues (dessiné ici, pas une image) pour le fond des en-têtes de page.
const WAVE = (() => {
  const dots = [];
  for (let i = 0; i < 14; i++) {
    for (let j = 0; j < 72; j++) {
      const x = j * 16 + (i % 2) * 8;
      const y = 150 + Math.sin(j / 9 + i / 3.2) * 46 + i * 11;
      const o = (0.12 + 0.5 * Math.sin((j / 72) * Math.PI)) * (1 - i / 16);
      dots.push(`<circle cx="${x}" cy="${y.toFixed(1)}" r="1.5" fill-opacity="${o.toFixed(2)}"/>`);
    }
  }
  return dots.join('');
})();
function DotWave() {
  return <svg className="ih-wave" viewBox="0 0 1150 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="#C8FF3A" dangerouslySetInnerHTML={{ __html: WAVE }} />;
}

// En-tête de page intérieure : fond bleu nuit à points, lien retour, titre et sous-titre.
export function PageHero({ back, title, lead, children }) {
  return (
    <section className="ih theme-dark">
      <DotWave />
      <div className="container ih-in">
        {back && <Link to={back[0]} className="ih-back"><Chev back />{back[1]}</Link>}
        <div className="ih-text">
          <h1 className="ih-title">{title}</h1>
          {lead && <p className="ih-lead">{lead}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}

// Photo pleine largeur.
export function WideImage({ name }) {
  return <div className="c-wide"><Photo name={name} sizes="100vw" ratio={0.42} /></div>;
}

// Cartes numérotées (fond blanc sur gris, ou bleu nuit sur bleu nuit).
export function Cards({ items, cols = 3, numbered = true }) {
  return (
    <ul className={'c-cards c-cols-' + cols}>
      {items.map(([title, text, extra], i) => (
        <li key={title} className="c-card">
          {numbered && <span className="c-step-num">{String(i + 1).padStart(2, '0')}</span>}
          <h3>{title}</h3>
          {text && <p>{text}</p>}
          {extra}
        </li>
      ))}
    </ul>
  );
}

// Bandes photo avec encadré blanc (réalisations, pôles).
export function Bands({ items }) {
  return (
    <div className="c-bands">
      {items.map(b => (
        <Link key={b.to} to={b.to} className="c-band">
          <Photo name={b.photo} className="c-cover" sizes="100vw" />
          <div className="container c-band-in">
            <div className="c-band-box">
              {b.kicker && <span className="c-band-sector">{b.kicker}</span>}
              <h3>{b.title}</h3>
              {b.text && <p>{b.text}</p>}
              {b.list && <ul className="c-band-list">{b.list.map(x => <li key={x}>{x}</li>)}</ul>}
              <span className="c-more">{b.more}<Chev /></span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

// Réalisations en liste numérotée : vignette, secteur, titre, résumé. Fond transparent
// (le film de l'accueil reste visible derrière). all = [lien, libellé] pour « Toutes les réalisations ».
export function CaseList({ items, all }) {
  return (
    <div className="c-cases">
      <ol className="c-case-list">
        {items.map((c, i) => (
          <li key={c.to}>
            <Link to={c.to} className="c-case">
              <span className="c-case-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="c-case-img"><Photo name={c.photo} ratio={0.66} sizes="(max-width: 760px) 96px, 220px" /></span>
              <span className="c-case-body">
                {c.kicker && <span className="c-case-kicker">{c.kicker}</span>}
                <h3 className="c-case-title">{c.title}</h3>
                {c.text && <span className="c-case-text">{c.text}</span>}
                <span className="c-more">{c.more}<Chev /></span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      {all && <Link to={all[0]} className="btn btn-navy c-cases-all">{all[1]}<Chev /></Link>}
    </div>
  );
}

// Pôles en grille de deux colonnes : chaque pôle a son icône lime dans un carré Nuit aux coins
// arrondis, comme les modules du cube. Fond transparent. all = [lien, libellé] pour « Tous nos pôles ».
export function ServiceGrid({ services, all }) {
  return (
    <div className="c-svc">
      <ul className="c-svc-grid">
        {services.map(s => (
          <li key={s.slug}>
            <Link to={'/services/' + s.slug} className="c-svc-item">
              <span className="c-svc-ico"><ServiceIcon slug={s.slug} size={24} /></span>
              <span className="c-svc-body">
                <span className="c-svc-tag">{s.tag}</span>
                <h3 className="c-svc-name">{s.name}<Chev /></h3>
                <span className="c-svc-text">{s.short}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {all && <Link to={all[0]} className="btn btn-navy c-svc-all">{all[1]}<Chev /></Link>}
    </div>
  );
}

// Étapes sur un fil vertical : le fil se remplit au défilement et chaque numéro s'allume en passant
// (animations dans lib/motion.jsx). Fond transparent. more = [lien, libellé].
export function Flow({ steps, more }) {
  return (
    <div className="c-flow-wrap">
      <ol className="c-flow">
        {steps.map((s, i) => (
          <li key={s.name} className="c-flow-step">
            <span className="c-flow-num">{String(i + 1).padStart(2, '0')}</span>
            <div className="c-flow-body">
              <h3>{s.name}</h3>
              <p>{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      {more && <Link to={more[0]} className="btn btn-navy c-flow-more">{more[1]}<Chev /></Link>}
    </div>
  );
}

// Carrousel horizontal (défilement natif + boutons précédent / suivant).
export function Carousel({ t, children, wide }) {
  const track = useRef();
  const go = dir => {
    const el = track.current;
    const rtl = getComputedStyle(el).direction === 'rtl';
    el.scrollBy({ left: dir * (rtl ? -1 : 1) * el.clientWidth * 0.8, behavior: 'smooth' });
  };
  return (
    <div className="c-carousel">
      <div ref={track} className={'c-track' + (wide ? ' c-track-wide' : '')} tabIndex={0}>{children}</div>
      <div className="c-arrows">
        <button type="button" onClick={() => go(-1)} aria-label={t.ui.prevSlide}><Chev /></button>
        <button type="button" onClick={() => go(1)} aria-label={t.ui.nextSlide}><Chev /></button>
      </div>
    </div>
  );
}

// Carte « histoire » des carrousels (photo, pastilles, titre, texte).
export function StoryCard({ to, photo, pills, title, text }) {
  return (
    <Link to={to} className="c-story">
      <div className="c-story-img"><Photo name={photo} ratio={0.62} sizes="(max-width: 700px) 85vw, 360px" /></div>
      <div className="c-pills">{pills.map((p, i) => <span key={p} className={'c-pill' + (i === 0 ? ' c-pill-solid' : '')}>{p}</span>)}</div>
      <h3 className="c-story-title">{title}<Chev /></h3>
      {text && <p className="c-story-text">{text}</p>}
    </Link>
  );
}

// Carrousel des bureaux (photo de la ville, lien vers la carte).
export function Offices({ t }) {
  return (
    <Carousel t={t} wide>
      {t.company.offices.map(([city], i) => (
        <a key={city} href={OFFICE_MAPS[i]} target="_blank" rel="noreferrer" className="c-office">
          <Photo name={OFFICE_PHOTOS[i]} className="c-cover" ratio={0.62} sizes="(max-width: 700px) 85vw, 420px" />
          <span className="c-office-name">{city}<Chev /></span>
        </a>
      ))}
    </Carousel>
  );
}
