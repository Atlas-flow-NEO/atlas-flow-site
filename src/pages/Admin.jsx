import { useCallback, useEffect, useMemo, useState } from 'react';
import { Logo } from '../components/Icons.jsx';
import '../styles/admin.css';

// Tableau de bord admin : demandes de devis recueillies par l'assistant.
// API : /api/admin/* (chatbot/admin.py), session par cookie sécurisé.

const STATUSES = [
  ['nouveau', 'Nouveau'],
  ['contacte', 'Contacté'],
  ['devis', 'Devis envoyé'],
  ['gagne', 'Gagné'],
  ['perdu', 'Perdu'],
];
const LABEL = Object.fromEntries(STATUSES);
const SERVICES = ['IA & automatisation', 'Data & analytique', 'Web & plateformes', 'ERP Odoo', 'Cloud & sécurité', 'Marketing & design'];

async function api(path, options = {}) {
  const res = await fetch('/api/admin' + path, {
    credentials: 'same-origin',
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(typeof data.detail === 'string' ? data.detail : 'Erreur ' + res.status);
    err.status = res.status;
    throw err;
  }
  return data;
}

const fmtDate = iso => {
  try {
    return new Intl.DateTimeFormat('fr-MA', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Casablanca' }).format(new Date(iso));
  } catch { return iso; }
};
const waLink = phone => 'https://wa.me/' + phone.replace(/[^\d]/g, '');

export default function Admin() {
  const [auth, setAuth] = useState('checking'); // checking | out | in

  useEffect(() => {
    document.title = 'Tableau de bord — Atlas NéoDig';
    const meta = document.createElement('meta');
    meta.name = 'robots'; meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    api('/me').then(() => setAuth('in')).catch(() => setAuth('out'));
    return () => meta.remove();
  }, []);

  if (auth === 'checking') return <div className="adm adm-center"><span className="adm-spinner" aria-label="Chargement" /></div>;
  if (auth === 'out') return <Login onDone={() => setAuth('in')} />;
  return <Dashboard onLogout={() => setAuth('out')} />;
}

function Login({ onDone }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await api('/login', { method: 'POST', body: JSON.stringify({ password }) });
      onDone();
    } catch (err) {
      setError(err.status === 429 ? 'Trop de tentatives : réessayez dans une minute.' : err.message);
    } finally { setBusy(false); }
  };

  return (
    <div className="adm adm-center">
      <form className="adm-login" onSubmit={submit}>
        <div className="adm-login-logo"><Logo /></div>
        <h1>Tableau de bord</h1>
        <p>Demandes de devis reçues par l’assistant du site.</p>
        <label className="adm-field">
          <span>Mot de passe</span>
          <input type="password" autoComplete="current-password" autoFocus required value={password} onChange={e => setPassword(e.target.value)} />
        </label>
        {error && <p className="adm-error" role="alert">{error}</p>}
        <button type="submit" className="adm-btn adm-btn-primary" disabled={busy || !password}>{busy ? 'Connexion…' : 'Se connecter'}</button>
      </form>
    </div>
  );
}

function Dashboard({ onLogout }) {
  const [data, setData] = useState({ leads: [], stats: null });
  const [status, setStatus] = useState('');
  const [service, setService] = useState('');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams({ status, service, q });
      setData(await api('/leads?' + params));
      setError('');
    } catch (err) {
      if (err.status === 401) onLogout(); else setError(err.message);
    }
  }, [status, service, q, onLogout]);

  useEffect(() => { const id = setTimeout(load, q ? 250 : 0); return () => clearTimeout(id); }, [load, q]);
  useEffect(() => { const id = setInterval(load, 60000); return () => clearInterval(id); }, [load]);

  const logout = async () => { await api('/logout', { method: 'POST' }).catch(() => {}); onLogout(); };
  const s = data.stats;
  const open = useMemo(() => data.leads.find(l => l.id === openId), [data.leads, openId]);

  const patch = async (id, body) => {
    const lead = await api('/leads/' + id, { method: 'PATCH', body: JSON.stringify(body) });
    setData(d => ({ ...d, leads: d.leads.map(l => (l.id === id ? lead : l)) }));
    load();
    return lead;
  };

  return (
    <div className="adm">
      <header className="adm-top">
        <div className="adm-top-in">
          <a href="/" className="adm-brand"><Logo /></a>
          <span className="adm-title">Tableau de bord</span>
          <div className="adm-top-actions">
            <a className="adm-btn adm-btn-ghost" href="/api/admin/leads.csv">Exporter (Excel)</a>
            <button type="button" className="adm-btn adm-btn-ghost" onClick={logout}>Se déconnecter</button>
          </div>
        </div>
      </header>

      <main className="adm-main">
        <h1 className="adm-h1">Demandes de devis</h1>
        {s && (
          <section className="adm-kpis" aria-label="Indicateurs">
            <Kpi label="Total" value={s.total} />
            <Kpi label="Nouvelles" value={s.by_status.nouveau} accent />
            <Kpi label="En cours" value={s.by_status.contacte + s.by_status.devis} />
            <Kpi label="Gagnées" value={s.by_status.gagne} />
            <Kpi label="7 derniers jours" value={s.last_7_days} />
            <Kpi label="Taux de réussite" value={s.win_rate == null ? '—' : s.win_rate + ' %'} />
          </section>
        )}

        <section className="adm-filters">
          <div className="adm-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={status === ''} onClick={() => setStatus('')}>Toutes <b>{s?.total ?? ''}</b></button>
            {STATUSES.map(([key, label]) => (
              <button key={key} type="button" role="tab" aria-selected={status === key} onClick={() => setStatus(key)}>
                {label} <b>{s?.by_status[key] ?? ''}</b>
              </button>
            ))}
          </div>
          <div className="adm-filter-row">
            <input type="search" className="adm-search" placeholder="Rechercher : nom, téléphone, ville, besoin…" value={q} onChange={e => setQ(e.target.value)} />
            <select className="adm-select" value={service} onChange={e => setService(e.target.value)} aria-label="Pôle">
              <option value="">Tous les pôles</option>
              {SERVICES.map(x => <option key={x} value={x}>{x}</option>)}
            </select>
          </div>
        </section>

        {error && <p className="adm-error">{error}</p>}

        {data.leads.length === 0 ? (
          <div className="adm-empty">
            <p><strong>Aucune demande{status || q || service ? ' pour ces filtres' : ' pour le moment'}.</strong></p>
            <p>Les demandes de devis confirmées dans le chat du site apparaissent ici automatiquement.</p>
          </div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr><th>Date</th><th>Client</th><th>Téléphone</th><th>Ville</th><th>Pôles</th><th>Besoin</th><th>Statut</th></tr>
              </thead>
              <tbody>
                {data.leads.map(l => (
                  <tr key={l.id} onClick={() => setOpenId(l.id)} className={l.id === openId ? 'is-open' : ''} tabIndex={0}
                    onKeyDown={e => { if (e.key === 'Enter') setOpenId(l.id); }}>
                    <td className="adm-nowrap">{fmtDate(l.created_at)}</td>
                    <td><strong>{l.full_name || '—'}</strong>{l.company && <span className="adm-sub">{l.company}</span>}</td>
                    <td className="adm-nowrap" dir="ltr">{l.phone}</td>
                    <td>{l.city}</td>
                    <td>{l.services.map(x => <span key={x} className="adm-tag">{x}</span>)}</td>
                    <td className="adm-need">{l.project_summary}</td>
                    <td><span className={'adm-status s-' + l.status}>{LABEL[l.status] || l.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {open && <Detail lead={open} onClose={() => setOpenId(null)} onPatch={patch} />}
    </div>
  );
}

function Kpi({ label, value, accent }) {
  return <div className={'adm-kpi' + (accent ? ' is-accent' : '')}><span>{label}</span><strong>{value}</strong></div>;
}

function Detail({ lead, onClose, onPatch }) {
  const [notes, setNotes] = useState(lead.notes || '');
  const [saved, setSaved] = useState('');

  useEffect(() => { setNotes(lead.notes || ''); setSaved(''); }, [lead.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [onClose]);

  const saveNotes = async () => { await onPatch(lead.id, { notes }); setSaved('Notes enregistrées'); };
  const details = (lead.project_details || '').split('\n').map(x => x.trim()).filter(Boolean);
  const info = [
    ['Téléphone', lead.phone], ['E-mail', lead.email], ['Ville', lead.city], ['Adresse', lead.address],
    ['Secteur', lead.sector], ['Délai', lead.timeline], ['Budget', lead.budget],
    ['Contact préféré', lead.preferred_contact], ['Langue', lead.language],
  ].filter(([, v]) => v);

  return (
    <>
      <div className="adm-overlay" onClick={onClose} />
      <aside className="adm-panel" role="dialog" aria-label={'Demande de ' + lead.full_name}>
        <header className="adm-panel-head">
          <div>
            <span className="adm-sub">Demande n° {lead.id} · {fmtDate(lead.created_at)}</span>
            <h2>{lead.full_name}</h2>
            {lead.company && <span className="adm-sub">{lead.company}</span>}
          </div>
          <button type="button" className="adm-x" onClick={onClose} aria-label="Fermer">×</button>
        </header>

        <div className="adm-panel-body">
          <label className="adm-field">
            <span>Statut</span>
            <select className="adm-select" value={lead.status} onChange={e => onPatch(lead.id, { status: e.target.value })}>
              {STATUSES.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>

          <div className="adm-actions">
            {lead.phone && <a className="adm-btn adm-btn-primary" href={'tel:' + lead.phone.replace(/[^\d+]/g, '')}>Appeler</a>}
            {lead.phone && <a className="adm-btn adm-btn-wa" href={waLink(lead.phone)} target="_blank" rel="noreferrer">WhatsApp</a>}
            {lead.email && <a className="adm-btn adm-btn-ghost-dark" href={'mailto:' + encodeURIComponent(lead.email) + '?subject=' + encodeURIComponent('Votre demande de devis — Atlas NéoDig')}>E-mail</a>}
          </div>

          <section>
            <h3>Besoin</h3>
            <p className="adm-summary">{lead.project_summary}</p>
            {lead.services.length > 0 && <p>{lead.services.map(x => <span key={x} className="adm-tag">{x}</span>)}</p>}
            {details.length > 0 && <ul className="adm-details">{details.map((d, i) => <li key={i}>{d}</li>)}</ul>}
          </section>

          <section>
            <h3>Coordonnées et cadrage</h3>
            <dl className="adm-info">{info.map(([k, v]) => <div key={k}><dt>{k}</dt><dd dir="auto">{v}</dd></div>)}</dl>
          </section>

          <section>
            <h3>Notes internes</h3>
            <textarea className="adm-notes" rows={5} value={notes} maxLength={5000} placeholder="Appel du…, devis envoyé le…, prochaine étape…"
              onChange={e => { setNotes(e.target.value); setSaved(''); }} />
            <div className="adm-notes-foot">
              <button type="button" className="adm-btn adm-btn-primary" onClick={saveNotes} disabled={notes === (lead.notes || '')}>Enregistrer les notes</button>
              {saved && <span className="adm-saved">{saved}</span>}
            </div>
          </section>
        </div>
      </aside>
    </>
  );
}
