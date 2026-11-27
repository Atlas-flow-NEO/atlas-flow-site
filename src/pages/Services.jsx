import { useTitle } from '../App.jsx';
import { CtaBand } from '../components/Blocks.jsx';
import { Bands, Cards, PageHero, Sec } from '../components/Corp.jsx';

export default function Services({ t }) {
  const p = t.servicesPage;
  useTitle(t, p.title);
  return (
    <>
      <PageHero back={['/', t.ui.home]} title={p.title} lead={p.lead} />
      <section className="c-sec c-sec-flush">
        <Bands items={t.services.map(s => ({
          to: '/services/' + s.slug, photo: s.slug, kicker: s.tag, title: s.name, text: s.short,
          list: s.offer.slice(0, 4).map(o => o[0]), more: t.ui.learn,
        }))} />
      </section>
      <Sec tone="grey" eyebrow={t.nav.services} title={p.transverseTitle}>
        <Cards items={p.transverse.map(x => [x])} cols={4} />
      </Sec>
      <CtaBand t={t} />
    </>
  );
}
