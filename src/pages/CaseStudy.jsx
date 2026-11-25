import { useTitle } from '../App.jsx';
import { Link } from '../lib/router.jsx';
import { Arrow } from '../components/Icons.jsx';
import { CaseVisual, CheckList, CtaBand, PageHead } from '../components/Blocks.jsx';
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
      <PageHead t={t} crumbs={[['/work', t.work.title]]} title={c.name} lead={c.summary} />
      <section className="section section-tight">
        <div className="container">
          <div className="cs-visual"><CaseVisual kind={c.kind} /></div>
          <div className="cs-grid">
            <dl className="cs-meta">
              <div><dt className="label">{L.sector}</dt><dd>{c.sector}</dd></div>
              <div><dt className="label">{L.service}</dt><dd><Link to={'/services/' + svc.slug}>{svc.name}</Link></dd></div>
              <div><dt className="label">{L.stack}</dt><dd><ul className="tags">{c.stack.map(s => <li key={s} className="mono">{s}</li>)}</ul></dd></div>
            </dl>
            <div className="cs-body">
              <h2 className="display h-md">{L.challenge}</h2>
              <p className="cs-text">{c.challenge}</p>
              <h2 className="display h-md">{L.solution}</h2>
              <CheckList items={c.solution} />
            </div>
          </div>
        </div>
      </section>
      <section className="section section-tight">
        <div className="container">
          <Link to={'/work/' + next.slug} className="other other-wide">
            <span className="label">{t.ui.next}</span>
            <span className="display other-name">{next.name}</span>
            <Arrow size={20} />
          </Link>
        </div>
      </section>
      <CtaBand t={t} />
    </>
  );
}
