import { useTitle } from '../App.jsx';
import { Link } from '../lib/router.jsx';
import { CheckList, CtaBand } from '../components/Blocks.jsx';
import { Chev, PageHero, Sec, WideImage } from '../components/Corp.jsx';
import NotFound from './NotFound.jsx';

export default function CaseStudy({ t, params }) {
  const cases = t.work.cases;
  const i = cases.findIndex(x => x.slug === params.slug);
  const c = cases[i];
  useTitle(t, c?.name);
  if (!c) return <NotFound t={t} />;
  const L = t.work.labels;
  const svc = t.services.find(s => s.slug === c.service);
  const next = cases[(i + 1) % cases.length];
  return (
    <>
      <PageHero back={['/work', t.work.title]} title={c.name} lead={c.summary} />

      <Sec eyebrow={c.sector} title={L.challenge}>
        <p className="c-intro">{c.challenge}</p>
        <dl className="c-meta">
          <div><dt>{L.sector}</dt><dd>{c.sector}</dd></div>
          <div><dt>{L.service}</dt><dd><Link to={'/services/' + svc.slug}>{svc.name}</Link></dd></div>
          <div><dt>{L.stack}</dt><dd><div className="c-pills">{c.stack.map(s => <span key={s} className="c-pill">{s}</span>)}</div></dd></div>
        </dl>
      </Sec>
      <WideImage name={'case-' + c.slug} />

      <Sec tone="grey" eyebrow={c.name} title={L.solution}>
        <CheckList items={c.solution} />
      </Sec>

      {c.results?.length > 0 && (
        <Sec eyebrow={c.name} title={L.results}>
          <div className="ba" role="table">
            <div className="ba-row ba-head" role="row"><span role="columnheader" className="label">{L.before}</span><span aria-hidden="true" /><span role="columnheader" className="label">{L.after}</span></div>
            {c.results.map(([b, a]) => (
              <div key={b} className="ba-row" role="row">
                <span role="cell" className="ba-before">{b}</span>
                <Chev />
                <span role="cell" className="ba-after">{a}</span>
              </div>
            ))}
          </div>
        </Sec>
      )}

      <section className="c-sec c-navy theme-dark">
        <div className="container">
          <Link to={'/work/' + next.slug} className="c-next">
            <span className="c-eyebrow">{t.ui.next}</span>
            <span className="c-next-name">{next.name}<Chev /></span>
          </Link>
        </div>
      </section>
      <CtaBand t={t} />
    </>
  );
}
