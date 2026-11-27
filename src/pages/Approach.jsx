import { useTitle } from '../App.jsx';
import { CtaBand } from '../components/Blocks.jsx';
import { Cards, PageHero, Sec, WideImage } from '../components/Corp.jsx';

export default function Approach({ t }) {
  const a = t.approach;
  useTitle(t, a.title);
  return (
    <>
      <PageHero back={['/', t.ui.home]} title={a.title} lead={a.lead} />
      <Sec eyebrow={t.nav.approach} title={t.home.approachTitle}>
        <ol className="c-timeline">
          {a.steps.map((s, i) => (
            <li key={s.name} className="c-tl-step">
              <span className="c-tl-num">{String(i + 1).padStart(2, '0')}</span>
              <div className="c-tl-body">
                <h3>{s.name}</h3>
                <p>{s.text}</p>
                <div className="c-pills"><span className="c-pill c-pill-solid">{a.labels.get}</span>{s.get.map(g => <span key={g} className="c-pill">{g}</span>)}</div>
              </div>
            </li>
          ))}
        </ol>
      </Sec>
      <WideImage name="team2" />
      <Sec tone="navy" eyebrow={t.nav.approach} title={a.principlesTitle}>
        <Cards items={a.principles} cols={3} />
      </Sec>
      <CtaBand t={t} />
    </>
  );
}
