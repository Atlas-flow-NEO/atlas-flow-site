import { useTitle } from '../App.jsx';
import { BRAND, OFFICE_MAPS } from '../config.js';
import { Arrow } from '../components/Icons.jsx';
import { CtaBand, PageHead } from '../components/Blocks.jsx';

// Page « Notre identité » : histoire, piliers, valeurs, engagements, promesse et implantations.
export default function Company({ t }) {
  const c = t.company;
  useTitle(t, t.nav.about);
  return (
    <>
      <PageHead t={t} title={c.title} lead={c.lead} />
      <section className="section section-tight">
        <div className="container split">
          <p className="label">{BRAND}</p>
          <div className="prose">{c.story.map((p, i) => <p key={i}>{p}</p>)}</div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <h2 className="display h-md">{c.pillarsTitle}</h2>
          <Cards items={c.pillars} n={4} />
        </div>
      </section>

      <section className="section section-tight">
        <div className="container">
          <h2 className="display h-md">{c.valuesTitle}</h2>
          <Cards items={c.values} n={4} />
        </div>
      </section>

      <section className="section section-tight">
        <div className="container split">
          <h2 className="label">{c.engagementsTitle}</h2>
          <dl className="rows">
            {c.engagements.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="section theme-dark promise">
        <div className="container split">
          <p className="label">{c.promiseLabel}</p>
          <p className="display promise-text">{c.promise}</p>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container split">
          <h2 className="label">{c.officesTitle}</h2>
          <ul className="offices">
            {c.offices.map(([city, country], i) => (
              <li key={city}>
                <span className="display office-city">{city}</span>
                <span className="office-country">{country}</span>
                <a className="link-arrow" href={OFFICE_MAPS[i]} target="_blank" rel="noreferrer">{c.mapLink}<Arrow /></a>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand t={t} />
    </>
  );
}

function Cards({ items, n }) {
  return (
    <div className={'principles n' + n}>
      {items.map(([title, text], i) => (
        <div key={title}><span className="mono step-num">{String(i + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{text}</p></div>
      ))}
    </div>
  );
}
