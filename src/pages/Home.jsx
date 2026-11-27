import { useEffect, useRef, useState } from 'react';
import { useTitle } from '../App.jsx';
import { Link } from '../lib/router.jsx';
import { ServiceIcon } from '../components/Icons.jsx';
import { CtaBand } from '../components/Blocks.jsx';
import { CaseList, Chev, Flow, Head, Offices, Sec, ServiceGrid } from '../components/Corp.jsx';
import FilmZone from '../components/FilmZone.jsx';
import { Photo } from '../lib/photos.jsx';

// Accueil de type « grand groupe » : héros plein écran, carrousels, bandes photo, chiffres clés.
export default function Home({ t }) {
  useTitle(t);
  const h = t.home;
  return (
    <>
      {/* 1. Héros plein écran : une phrase, une actualité, un bouton pour descendre */}
      <section className="c-hero theme-dark">
        <HeroMedia t={t} />
        <div className="c-hero-shade" />
        <div className="container c-hero-in">
          <h1 className="c-hero-title">{h.h1} {h.h1Accent}</h1>
          <p className="c-hero-sub">{h.eyebrow}</p>
        </div>
        <Link to={h.news.to} className="c-news">
          <span className="c-news-label">{h.news.label}</span>
          <strong>{h.news.title}</strong>
          <span className="c-more">{t.ui.discover}<Chev /></span>
        </Link>
        <a href="#home-core" className="c-down" aria-label={t.ui.discover}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 7l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </a>
      </section>

      {/* Film « le noyau » : de la fin du héros jusqu'à l'appel à l'action, le cube reste collé sur le côté
          et s'ouvre au fil du défilement, pendant que les sections défilent à côté de lui. */}
      <FilmZone id="home-core">
        {/* 2. Pôles en grille, fond transparent (le film reste visible derrière) */}
        <Sec id="home-services" eyebrow={t.nav.services} title={h.servicesTitle}>
          <p className="c-intro">{h.lead}</p>
          <ServiceGrid services={t.services} all={['/services', t.ui.allServices]} />
        </Sec>

        {/* 3. Réalisations : liste numérotée sur fond transparent (le film reste visible derrière) */}
        <section className="c-sec">
          <div className="container">
            <Head eyebrow={t.nav.work} title={h.workTitle} />
            <p className="c-intro">{h.workLead}</p>
            <CaseList
              items={t.work.cases.map(c => ({ to: '/work/' + c.slug, photo: 'case-' + c.slug, kicker: c.sector, title: c.name, text: c.summary, more: t.ui.viewCase }))}
              all={['/work', t.ui.allWork]}
            />
          </div>
        </section>

        {/* 4. Bande entreprise + chiffres clés */}
        <Sec tone="navy" eyebrow={t.nav.company} title={h.aboutTitle}>
          <p className="c-intro">{h.aboutText}</p>
          <Link to="/company" className="btn btn-primary btn-block">{h.aboutCta}<Chev /></Link>
          <dl className="c-figures">
            {h.facts.map(([k, v], i) => (
              <div key={k} className="c-figure">
                <span className="c-figure-ico"><ServiceIcon slug={['cloud', 'odoo', 'ai-agents'][i] || 'data'} size={30} /></span>
                <dt>{k}</dt><dd>{v}</dd>
              </div>
            ))}
          </dl>
        </Sec>

        {/* 5. Carrousel des bureaux */}
        <section className="c-sec c-navy c-navy-2 theme-dark">
          <div className="container">
            <Head eyebrow={t.company.officesTitle} title={h.officesTitle} />
            <Offices t={t} />
            <Link to="/contact" className="btn btn-primary btn-block">{t.ui.contactUs}<Chev /></Link>
          </div>
        </section>

        {/* 6. Méthode : étapes sur un fil vertical, fond transparent (le film reste visible derrière) */}
        <Sec tone="grey" eyebrow={t.nav.approach} title={h.approachTitle}>
          <p className="c-intro">{h.approachLead}</p>
          <Flow steps={t.approach.steps} more={['/approach', t.ui.learn]} />
        </Sec>

        {/* Témoignages : la section n'apparaît que quand home.testimonials contient de vrais avis clients
            (format : { quote, name, role, company }). */}
        {h.testimonials?.length > 0 && (
          <Sec eyebrow={t.nav.work} title={h.testimonialsTitle}>
            <div className="quotes">
              {h.testimonials.map(q => (
                <figure key={q.name} className="quote">
                  <blockquote>{q.quote}</blockquote>
                  <figcaption><strong>{q.name}</strong>{q.role && <span>{q.role}{q.company && ' · ' + q.company}</span>}</figcaption>
                </figure>
              ))}
            </div>
          </Sec>
        )}
      </FilmZone>

      <CtaBand t={t} />
    </>
  );
}

// Vidéo du héros : mosquée Hassan II vue de l'océan, Casablanca (Pexels, licence libre), muette, en boucle avec bouton Pause. Photo seule sur mobile, en mode économie de données
// ou si le visiteur a demandé moins d'animations.
function HeroMedia({ t }) {
  const ref = useRef();
  const [video, setVideo] = useState(false);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = matchMedia('(max-width: 760px)').matches;
    const save = navigator.connection?.saveData;
    setVideo(!calm && !small && !save);
  }, []);
  const toggle = () => {
    const v = ref.current;
    if (v.paused) { v.play(); setPlaying(true); } else { v.pause(); setPlaying(false); }
  };
  return (
    <>
      <img className="c-cover" src="/media/hero-poster.jpg?v=hassan2" alt="" fetchpriority="high" />
      {video && (
        <>
          <video ref={ref} className="c-cover c-video" src="/media/hero.mp4?v=hassan2" poster="/media/hero-poster.jpg?v=hassan2"
            autoPlay muted loop playsInline preload="auto" aria-hidden="true" />
          <button type="button" className="c-pause" onClick={toggle} aria-pressed={!playing}>
            {playing
              ? <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1h2v8H2zM6 1h2v8H6z" fill="currentColor" /></svg>
              : <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1l7 4-7 4z" fill="currentColor" /></svg>}
            {playing ? t.ui.pause : t.ui.play}
          </button>
        </>
      )}
    </>
  );
}
