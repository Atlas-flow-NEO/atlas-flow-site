import { useTitle } from '../App.jsx';
import { Link } from '../lib/router.jsx';
import { Chev, PageHero } from '../components/Corp.jsx';

export default function NotFound({ t }) {
  useTitle(t, t.ui.notFoundTitle);
  return (
    <PageHero back={['/', t.ui.home]} title={t.ui.notFoundTitle} lead={t.ui.notFoundText}>
      <Link to="/" className="btn btn-primary">{t.ui.backHome}<Chev /></Link>
    </PageHero>
  );
}
