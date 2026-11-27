import { useTitle } from '../App.jsx';
import { PageHero, Sec } from '../components/Corp.jsx';

// Page « Confidentialité » : traitement des données personnelles (loi 09-08). Textes dans content/*.js (privacy).
export default function Privacy({ t }) {
  const p = t.privacy;
  useTitle(t, p.title);
  return (
    <>
      <PageHero back={['/', t.ui.home]} title={p.title} lead={p.lead} />
      <Sec eyebrow={p.updated} title={p.title}>
        <div className="c-prose privacy">
          {p.sections.map(([heading, paragraphs]) => (
            <section key={heading}>
              <h3>{heading}</h3>
              {paragraphs.map(text => <p key={text}>{text}</p>)}
            </section>
          ))}
        </div>
      </Sec>
    </>
  );
}
