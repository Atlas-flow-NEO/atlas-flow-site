import { useTitle } from '../App.jsx';
import { CtaBand, PageHead } from '../components/Blocks.jsx';

export default function Approach({ t }) {
  const a = t.approach;
  useTitle(t, a.title);
  return (
    <>
      <PageHead t={t} title={a.title} lead={a.lead} />
      <section className="section section-tight">
        <div className="container">
          <ol className="phases">
            {a.steps.map((s, i) => (
              <li key={s.name} className="phase">
                <div className="phase-head">
                  <span className="mono step-num">{String(i + 1).padStart(2, '0')}</span>
                  <h2 className="display h-md">{s.name}</h2>
                </div>
                <p className="phase-text">{s.text}</p>
                <div><p className="label">{a.labels.get}</p><ul className="dash-list">{s.get.map(g => <li key={g}>{g}</li>)}</ul></div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="section section-dark theme-dark">
        <div className="container">
          <h2 className="display h-md">{a.principlesTitle}</h2>
          <div className="principles">
            {a.principles.map(([n, d]) => <div key={n}><h3>{n}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </section>
      <CtaBand t={t} />
    </>
  );
}
