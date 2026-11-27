import { useEffect, useRef, useState } from 'react';
import CHAT from '../content/chat.js';
import { CONTENT } from '../content/index.js';
import { Link } from '../lib/router.jsx';

// Assistant du site : bulle flottante + panneau de discussion, relié à /api/chat (LangGraph + OpenAI).
// La conversation est gardée pour l'onglet (sessionStorage) : elle survit aux changements de page.

const STORE = 'af-chat';
const newId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()).replace(/[^A-Za-z0-9]/g, '').slice(0, 32);

function load() {
  try {
    const s = JSON.parse(sessionStorage.getItem(STORE));
    if (s && s.id && Array.isArray(s.messages)) return s;
  } catch { /* stockage indisponible */ }
  return { id: newId(), messages: [] };
}

// Liens cliquables pour les URL et e-mails dans les réponses, sans HTML injecté.
function Linkify({ text }) {
  const parts = text.split(/(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+)/g);
  return parts.map((p, i) => {
    if (/^https?:\/\//.test(p)) {
      const url = p.replace(/[.,;:]+$/, '');
      return <a key={i} href={url} target={url.includes('atlasneodig.com') ? undefined : '_blank'} rel="noreferrer">{url.replace(/^https?:\/\//, '')}</a>;
    }
    if (/@/.test(p) && /^[\w.+-]+@[\w-]+\.[\w.]+$/.test(p)) return <a key={i} href={'mailto:' + p.replace(/[.]+$/, '')}>{p}</a>;
    return <span key={i}>{p}</span>;
  });
}

export default function ChatWidget({ lang }) {
  const t = CHAT[lang] || CHAT.fr;
  const [open, setOpen] = useState(false);
  const [state, setState] = useState(load);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useRef(null);
  const input = useRef(null);

  useEffect(() => { try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch { /* ignoré */ } }, [state]);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' }); }, [state.messages, busy, open]);
  useEffect(() => {
    if (!open) return;
    const onKey = e => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);

  const last = state.messages[state.messages.length - 1];
  const push = m => setState(s => ({ ...s, messages: [...s.messages, m] }));

  async function send(text) {
    const message = text.trim();
    if (!message || busy) return;
    setDraft('');
    push({ role: 'user', text: message });
    setBusy(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: state.id, message: message.slice(0, 1000), lang }),
      });
      if (res.status === 429) { push({ role: 'error', text: t.tooMany }); return; }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { push({ role: 'error', text: typeof data.detail === 'string' ? data.detail : t.error }); return; }
      push({ role: 'bot', text: data.reply, options: Array.isArray(data.options) ? data.options.slice(0, 5) : [] });
    } catch {
      push({ role: 'error', text: t.error });
    } finally {
      setBusy(false);
      input.current?.focus();
    }
  }

  const reset = () => setState({ id: newId(), messages: [] });
  const submit = e => { e.preventDefault(); send(draft); };
  const onKeyDown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(draft); } };

  return (
    <div className={'chat' + (open ? ' is-open' : '')}>
      {open && (
        <section className="chat-panel" role="dialog" aria-label={t.title}>
          <header className="chat-head">
            <span className="chat-avatar" aria-hidden="true">
              <svg viewBox="0 0 64 64" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M7 46L22 17L33 35L42 23L57 46" /><path d="M7 56C15 50 21 62 30 56C39 50 45 62 57 56" /></svg>
            </span>
            <span className="chat-titles"><strong>{t.title}</strong><span><i className="chat-dot" />{t.status}</span></span>
            {state.messages.length > 0 && (
              <button type="button" className="chat-icon" onClick={reset} aria-label={t.reset} title={t.reset}>
                <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 9a5.5 5.5 0 1 0 1.6-3.9M3.5 3.5v2.6h2.6" /></svg>
              </button>
            )}
            <button type="button" className="chat-icon" onClick={() => setOpen(false)} aria-label={t.close} title={t.close}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4.5 7 4.5 4.5L13.5 7" /></svg>
            </button>
          </header>

          <div className="chat-list" ref={list} aria-live="polite">
            <p className="chat-msg bot">{t.greeting}</p>
            {state.messages.length === 0 && (
              <div className="chat-suggest">
                <p className="chat-suggest-label">{t.faq}</p>
                {t.suggestions.map(s => (
                  <button key={s} type="button" onClick={() => send(s)}>
                    <span>{s}</span>
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
                  </button>
                ))}
              </div>
            )}
            {state.messages.map((m, i) => (
              <p key={i} className={'chat-msg ' + m.role} dir="auto">{m.role === 'user' ? m.text : <Linkify text={m.text} />}</p>
            ))}
            {/* Choix proposés par l'assistant : seulement sous son dernier message. */}
            {!busy && last?.role === 'bot' && last.options?.length > 0 && (
              <div className="chat-options" role="group">
                {last.options.map(o => <button key={o} type="button" dir="auto" onClick={() => send(o)}>{o}</button>)}
              </div>
            )}
            {busy && <p className="chat-msg bot chat-typing" aria-label={t.typing}><i /><i /><i /></p>}
          </div>

          <form className="chat-form" onSubmit={submit}>
            <div className="chat-composer">
              <textarea ref={input} rows={1} value={draft} maxLength={1000} placeholder={t.placeholder} aria-label={t.placeholder}
                onChange={e => setDraft(e.target.value)} onKeyDown={onKeyDown} dir="auto" />
              <button type="submit" className="chat-send" disabled={busy || !draft.trim()} aria-label={t.send}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg>
              </button>
            </div>
            <p className="chat-privacy">{CONTENT[lang]?.privacy.chat || t.privacy} <Link to="/confidentialite">{CONTENT[lang]?.privacy.link}</Link></p>
          </form>
        </section>
      )}

      <button type="button" className="chat-fab" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? t.close : t.open}>
        {open
          ? <svg width="22" height="22" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4.5 7 4.5 4.5L13.5 7" /></svg>
          : <svg width="24" height="24" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 7.5A3.5 3.5 0 0 1 8.5 4h11A3.5 3.5 0 0 1 23 7.5v7a3.5 3.5 0 0 1-3.5 3.5H13l-5 4v-4A3 3 0 0 1 5 15z" /></svg>}
        {!open && <span className="chat-fab-label">{t.fab}</span>}
      </button>
    </div>
  );
}
