import { useTitle } from '../App.jsx';
import { Link } from '../lib/router.jsx';
import { CheckList, CtaBand } from '../components/Blocks.jsx';
import { Bands, Cards, Carousel, Chev, Head, PageHero, Sec, StoryCard, WideImage } from '../components/Corp.jsx';
import NotFound from './NotFound.jsx';

export default function ServiceDetail({ t, params }) {
  const s = t.services.find(x => x.slug === params.slug);
  useTitle(t, s?.name);
  if (!s) return <NotFound t={t} />;
  const p = t.servicesPage;
  const cases = t.work.cases.filter(c => c.service === s.slug);
  const others = t.services.filter(x => x.slug !== s.slug);
  return (
    <>
      <PageHero back={['/services', p.title]} title={s.name} lead={s.short}>
        <Link to="/contact" className="btn btn-primary">{t.ui.start}<Chev /></Link>
      </PageHero>

      <Sec eyebrow={s.tag} title={s.name}>
        <p className="c-intro">{s.lead}</p>
      </Sec>
      <WideImage name={s.slug} />

      <Sec eyebrow={s.name} title={p.offerTitle}>
        <Cards items={s.offer} cols={3} />
      </Sec>

      <Sec tone="grey" eyebrow={s.name} title={s.casesTitle || p.casesTitle}>
        <ul className="c-tiles">{s.cases.map(c => <li key={c}>{c}</li>)}</ul>
        {s.stack && (
          <div className="c-stack">
            <p className="c-eyebrow">{s.stackTitle || p.stackTitle}</p>
            <div className="c-pills">{s.stack.map(x => <span key={x} className="c-pill">{x}</span>)}</div>
          </div>
        )}
      </Sec>

      {s.local && (
        <Sec tone="navy" eyebrow={s.name} title={s.localTitle}>
          <CheckList items={s.local} />
        </Sec>
      )}

      {cases.length > 0 && (
        <section className="c-sec c-sec-flush">
          <div className="container"><Head eyebrow={s.name} title={t.nav.work} /></div>
          <Bands items={cases.map(c => ({ to: '/work/' + c.slug, photo: 'case-' + c.slug, kicker: c.sector, title: c.name, text: c.summary, more: t.ui.viewCase }))} />
        </section>
      )}

      <Sec eyebrow={t.nav.services} title={t.ui.allServices}>
        <Carousel t={t}>
          {others.map(o => <StoryCard key={o.slug} to={'/services/' + o.slug} photo={o.slug} pills={[o.tag, t.nav.services]} title={o.name} text={o.short} />)}
        </Carousel>
      </Sec>
      <CtaBand t={t} />
    </>
  );
}
