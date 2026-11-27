import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { CONTENT } from './content';
import { usePath, match } from './lib/router.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import ChatWidget from './components/ChatWidget.jsx';
import Motion from './lib/motion.jsx';
import Home from './pages/Home.jsx';
import Services from './pages/Services.jsx';
import ServiceDetail from './pages/ServiceDetail.jsx';
import Work from './pages/Work.jsx';
import CaseStudy from './pages/CaseStudy.jsx';
import Approach from './pages/Approach.jsx';
import Company from './pages/Company.jsx';
import Contact from './pages/Contact.jsx';
import NotFound from './pages/NotFound.jsx';
import Privacy from './pages/Privacy.jsx';

const Admin = lazy(() => import('./pages/Admin.jsx'));

const ROUTES = [
  ['/', Home],
  ['/services', Services],
  ['/services/:slug', ServiceDetail],
  ['/work', Work],
  ['/work/:slug', CaseStudy],
  ['/approach', Approach],
  ['/company', Company],
  ['/contact', Contact],
  ['/confidentialite', Privacy],
];

const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* stockage indisponible */ } };

export default function App() {
  const path = usePath();
  const [lang, setLangState] = useState(() => (CONTENT[read('af-lang')] ? read('af-lang') : 'fr'));
  const main = useRef(null);
  const first = useRef(true);
  const t = CONTENT[lang];

  const setLang = l => { write('af-lang', l); setLangState(l); };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Changement de page : retour en haut (ou vers l'ancre), focus sur le contenu pour les lecteurs d'écran.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [path]);

  // Tableau de bord admin : page à part (sans en-tête, pied de page ni assistant), chargée à la demande.
  if (path === '/admin' || path.startsWith('/admin/')) {
    return <Suspense fallback={null}><Admin /></Suspense>;
  }

  const found = match(path, ROUTES);
  const Page = found ? found.page : NotFound;

  return (
    <>
      <a className="skip" href="#main">{t.ui.skip}</a>
      <Header t={t} lang={lang} setLang={setLang} path={path} />
      <main id="main" ref={main} tabIndex={-1}>
        <Page key={path} t={t} lang={lang} params={found?.params || {}} />
      </main>
      <Footer t={t} lang={lang} setLang={setLang} />
      <ChatWidget lang={lang} />
      <Motion path={path} lang={lang} />
    </>
  );
}

// Titre de l'onglet, appelé par chaque page.
export function useTitle(t, title) {
  useEffect(() => { document.title = title ? `${title} — Atlas NéoDig` : t.meta.title; }, [t, title]);
}
