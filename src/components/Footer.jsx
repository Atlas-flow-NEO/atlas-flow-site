import { Link } from '../lib/router.jsx';
import { EMAIL, PHONE, WHATSAPP } from '../config.js';
import { Logo } from './Icons.jsx';
import { LangSwitch } from './Header.jsx';

export default function Footer({ t, lang, setLang }) {
  return (
    <footer className="ftr theme-dark">
      <div className="container">
        <div className="ftr-top">
          <div className="ftr-brand">
            <Logo />
            <p>{t.footer.tagline}</p>
          </div>
          <nav className="ftr-cols" aria-label="Plan du site">
            <div>
              <p className="label">{t.footer.cols.services}</p>
              <ul>{t.services.map(s => <li key={s.slug}><Link to={'/services/' + s.slug}>{s.name}</Link></li>)}</ul>
            </div>
            <div>
              <p className="label">{t.footer.cols.company}</p>
              <ul>
                <li><Link to="/company">{t.nav.about}</Link></li>
                <li><Link to="/work">{t.nav.work}</Link></li>
                <li><Link to="/approach">{t.nav.approach}</Link></li>
              </ul>
            </div>
            <div>
              <p className="label">{t.footer.cols.contact}</p>
              <ul>
                {EMAIL && <li><a href={'mailto:' + EMAIL} dir="ltr">{EMAIL}</a></li>}
                {PHONE && <li><a href={'tel:' + PHONE.replace(/\s/g, '')} dir="ltr">{PHONE}</a></li>}
                {WHATSAPP && <li><a href={'https://wa.me/' + WHATSAPP} target="_blank" rel="noreferrer">WhatsApp</a></li>}
                <li><span>{t.ui.offices}</span></li>
                <li><Link to="/contact">{t.ui.start}</Link></li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="ftr-bottom">
          <p>© {new Date().getFullYear()} Atlas NéoDig. {t.footer.rights}</p>
          <LangSwitch lang={lang} setLang={setLang} label={t.ui.language} />
        </div>
      </div>
    </footer>
  );
}
