import { useTitle } from '../App.jsx';
import { Link } from '../lib/router.jsx';
import { Arrow } from '../components/Icons.jsx';
import { CaseCard, CtaBand, PageHead } from '../components/Blocks.jsx';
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
      <PageHead t={t} crumbs={[['/services', p.title]]} title={s.name} lead={s.lead}>
        <div className="phead-actions"><Link to="/contact" className="btn btn-primary">{t.ui.start}<Arrow /></Link></div>
      </PageHead>

      <section className="section section-tight">
        <div className="container split">
          <h2 className="label">{p.offerTitle}</h2>
          <div className="offer-grid">
            {s.offer.map(([n, d], i) => (
              <div key={n} className="offer"><span className="mono step-num">{String(i + 1).padStart(2, '0')}</span><h3>{n}</h3><p>{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container split">
          <h2 className="label">{s.casesTitle || p.casesTitle}</h2>
          <ul className="tags tags-lg">{s.cases.map(c => <li key={c}>{c}</li>)}</ul>
        </div>
        {s.stack && (
          <div className="container split split-gap">
            <h2 className="label">{s.stackTitle || p.stackTitle}</h2>
            <ul className="tags">{s.stack.map(c => <li key={c}>{c}</li>)}</ul>
          </div>
        )}
      </section>

      {cases.length > 0 && (
        <section className="section section-alt">
          <div className="container">
            <div className="row-head"><h2 className="display h-md">{t.nav.work}</h2><Link to="/work" className="link-arrow">{t.ui.allWork}<Arrow /></Link></div>
            <div className="case-grid">{cases.map(c => <CaseCard key={c.slug} c={c} t={t} />)}</div>
          </div>
        </section>
      )}

      <section className="section section-tight">
        <div className="container other-grid">
          {others.map(o => (
            <Link key={o.slug} to={'/services/' + o.slug} className="other">
              <span className="label">{t.nav.services}</span>
              <span className="display other-name">{o.name}</span>
              <Arrow size={20} />
            </Link>
          ))}
        </div>
      </section>
      <CtaBand t={t} />
    </>
  );
}
