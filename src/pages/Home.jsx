import { useTitle } from '../App.jsx';
import { Link } from '../lib/router.jsx';
import { Arrow } from '../components/Icons.jsx';
import { CaseCard, CtaBand, HeroDemo, SectionHead, ServiceCard } from '../components/Blocks.jsx';

export default function Home({ t }) {
  useTitle(t);
  const h = t.home;
  return (
    <>
      <section className="hero theme-dark">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="label">{h.eyebrow}</p>
            <h1 className="display hero-title">{h.h1} <mark className="hl">{h.h1Accent}</mark></h1>
            <p className="hero-lead">{h.lead}</p>
            <div className="hero-actions">
              <Link to="/contact" className="btn btn-primary">{t.ui.start}<Arrow /></Link>
              <Link to="/services" className="btn btn-line">{h.cta2}</Link>
            </div>
          </div>
          <HeroDemo t={t} />
        </div>
        <div className="container">
          <dl className="facts">
            {h.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead index="01" label={t.nav.services} title={h.servicesTitle} lead={h.servicesLead} />
          <div className="svc-grid">{t.services.map(s => <ServiceCard key={s.slug} s={s} t={t} />)}</div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <SectionHead index="02" label={t.nav.work} title={h.workTitle} lead={h.workLead}
            action={<Link to="/work" className="link-arrow">{t.ui.allWork}<Arrow /></Link>} />
          <div className="case-grid">{t.work.cases.map(c => <CaseCard key={c.slug} c={c} t={t} />)}</div>
        </div>
      </section>

      <section className="section section-dark theme-dark">
        <div className="container">
          <SectionHead index="03" label={t.nav.approach} title={h.approachTitle} lead={h.approachLead}
            action={<Link to="/approach" className="link-arrow">{t.ui.learn}<Arrow /></Link>} />
          <ol className="steps">
            {t.approach.steps.map((s, i) => (
              <li key={s.name}><span className="mono step-num">{String(i + 1).padStart(2, '0')}</span><h3>{s.name}</h3><p>{s.text}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container about-grid">
          <div>
            <p className="label"><span className="label-num">04</span>{t.nav.company}</p>
            <h2 className="display shead-title">{h.aboutTitle}</h2>
          </div>
          <div className="about-side">
            <p className="about-text">{h.aboutText}</p>
            <ul className="tags">{h.teams.map(x => <li key={x}>{x}</li>)}</ul>
            <Link to="/company" className="link-arrow">{h.aboutCta}<Arrow /></Link>
          </div>
        </div>
      </section>

      <CtaBand t={t} />
    </>
  );
}
