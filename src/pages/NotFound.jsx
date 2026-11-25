import { useTitle } from '../App.jsx';
import { Link } from '../lib/router.jsx';
import { Arrow } from '../components/Icons.jsx';

export default function NotFound({ t }) {
  useTitle(t, t.ui.notFoundTitle);
  return (
    <section className="phead nf">
      <div className="container">
        <p className="label mono">404</p>
        <h1 className="display phead-title">{t.ui.notFoundTitle}</h1>
        <p className="phead-lead">{t.ui.notFoundText}</p>
        <Link to="/" className="btn btn-primary">{t.ui.backHome}<Arrow /></Link>
      </div>
    </section>
  );
}
