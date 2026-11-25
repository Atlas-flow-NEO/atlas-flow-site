import { useTitle } from '../App.jsx';
import { CaseCard, CtaBand, PageHead } from '../components/Blocks.jsx';

export default function Work({ t }) {
  useTitle(t, t.work.title);
  return (
    <>
      <PageHead t={t} title={t.work.title} lead={t.work.lead} />
      <section className="section section-tight">
        <div className="container case-grid">{t.work.cases.map(c => <CaseCard key={c.slug} c={c} t={t} />)}</div>
      </section>
      <CtaBand t={t} />
    </>
  );
}
