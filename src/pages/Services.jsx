import { useTitle } from '../App.jsx';
import { Link } from '../lib/router.jsx';
import { Arrow, ServiceIcon } from '../components/Icons.jsx';
import { CtaBand, PageHead } from '../components/Blocks.jsx';

export default function Services({ t }) {
  const p = t.servicesPage;
  useTitle(t, p.title);
  return (
    <>
      <PageHead t={t} title={p.title} lead={p.lead} />
      <section className="section section-tight">
        <div className="container">
          {t.services.map((s, i) => (
            <article key={s.slug} className="svc-row">
              <div className="svc-row-head">
                <span className="mono step-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="svc-ico"><ServiceIcon slug={s.slug} /></span>
                <h2 className="display svc-row-title">{s.name}</h2>
                <span className="svc-tag mono">{s.tag}</span>
              </div>
              <div className="svc-row-body">
                <p className="svc-row-lead">{s.short}</p>
                <ul className="svc-row-list">{s.offer.slice(0, 4).map(([n, d]) => <li key={n}><strong>{n}</strong><span>{d}</span></li>)}</ul>
                <Link to={'/services/' + s.slug} className="link-arrow">{t.ui.learn}<Arrow /></Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="section section-dark theme-dark">
        <div className="container">
          <h2 className="display h-md">{p.transverseTitle}</h2>
          <div className="principles n4">
            {p.transverse.map((x, i) => <div key={x}><span className="mono step-num">{String(i + 1).padStart(2, '0')}</span><h3>{x}</h3></div>)}
          </div>
        </div>
      </section>
      <CtaBand t={t} />
    </>
  );
}
