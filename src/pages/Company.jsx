import { useTitle } from '../App.jsx';
import { Link } from '../lib/router.jsx';
import { BRAND } from '../config.js';
import { CtaBand } from '../components/Blocks.jsx';
import { Cards, Chev, Offices, PageHero, Sec, WideImage } from '../components/Corp.jsx';

// Page « Notre identité » : histoire, piliers, valeurs, engagements, promesse et implantations.
export default function Company({ t }) {
  const c = t.company;
  useTitle(t, t.nav.about);
  return (
    <>
      <PageHero back={['/', t.ui.home]} title={c.title} lead={c.lead} />
      <Sec eyebrow={BRAND} title={t.home.aboutTitle}>
        <div className="c-prose">{c.story.map((p, i) => <p key={i}>{p}</p>)}</div>
      </Sec>
      <WideImage name="team" />

      <Sec tone="grey" eyebrow={BRAND} title={c.pillarsTitle}>
        <Cards items={c.pillars} cols={4} />
      </Sec>

      <Sec eyebrow={BRAND} title={c.valuesTitle}>
        <Cards items={c.values} cols={4} />
      </Sec>

      <Sec tone="grey" eyebrow={BRAND} title={c.engagementsTitle}>
        <Cards items={c.engagements} cols={3} numbered={false} />
      </Sec>

      <section className="c-sec c-navy theme-dark">
        <div className="container">
          <p className="c-eyebrow">{c.promiseLabel}</p>
          <blockquote className="c-quote">{c.promise}</blockquote>
          <span className="c-bar" aria-hidden="true" />
        </div>
      </section>

      <section className="c-sec c-navy c-navy-2 theme-dark">
        <div className="container">
          <div className="c-head">
            <p className="c-eyebrow">{BRAND}</p>
            <h2 className="c-title">{c.officesTitle}</h2>
            <span className="c-bar" aria-hidden="true" />
          </div>
          <Offices t={t} />
          <Link to="/contact" className="btn btn-primary btn-block">{t.ui.contactUs}<Chev /></Link>
        </div>
      </section>
      <CtaBand t={t} />
    </>
  );
}
