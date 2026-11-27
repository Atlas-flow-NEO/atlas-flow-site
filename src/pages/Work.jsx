import { useTitle } from '../App.jsx';
import { CtaBand } from '../components/Blocks.jsx';
import { Bands, PageHero } from '../components/Corp.jsx';

export default function Work({ t }) {
  useTitle(t, t.work.title);
  return (
    <>
      <PageHero back={['/', t.ui.home]} title={t.work.title} lead={t.work.lead} />
      <section className="c-sec c-sec-flush">
        <Bands items={t.work.cases.map(c => ({ to: '/work/' + c.slug, photo: 'case-' + c.slug, kicker: c.sector, title: c.name, text: c.summary, more: t.ui.viewCase }))} />
      </section>
      <CtaBand t={t} />
    </>
  );
}
