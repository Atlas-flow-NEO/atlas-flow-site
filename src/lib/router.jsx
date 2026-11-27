import { useEffect, useState } from 'react';

// Routeur minimal basé sur l'History API : de vraies URL (/services/data) sans dépendance.
export function navigate(to) {
  if (to === location.pathname + location.hash) return;
  history.pushState(null, '', to);
  dispatchEvent(new PopStateEvent('popstate'));
}

export function usePath() {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => {
    const on = () => setPath(location.pathname);
    addEventListener('popstate', on);
    return () => removeEventListener('popstate', on);
  }, []);
  return path;
}

export function Link({ to, onClick, ...rest }) {
  const click = e => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  };
  return <a href={to} onClick={click} {...rest} />;
}

// Adresse mal formée (ex. « %E0 ») : on garde le texte brut au lieu de planter la page.
const safeDecode = s => { try { return decodeURIComponent(s); } catch { return s; } };

// Associe un chemin à une page et ses paramètres.
export function match(path, routes) {
  const parts = path.replace(/\/+$/, '').split('/').filter(Boolean);
  for (const [pattern, page] of routes) {
    const p = pattern.split('/').filter(Boolean);
    if (p.length !== parts.length) continue;
    const params = {};
    if (p.every((seg, i) => (seg.startsWith(':') ? (params[seg.slice(1)] = safeDecode(parts[i]), true) : seg === parts[i]))) return { page, params };
  }
  return null;
}
