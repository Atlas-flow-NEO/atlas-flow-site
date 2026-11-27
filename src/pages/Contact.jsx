import { useState } from 'react';
import { useTitle } from '../App.jsx';
import { EMAIL, PHONE, SITE, WHATSAPP } from '../config.js';
import { Arrow } from '../components/Icons.jsx';
import { PageHero } from '../components/Corp.jsx';
import { Link } from '../lib/router.jsx';

// Sans serveur, le formulaire prépare un e-mail dans la messagerie du visiteur.
// Pour un envoi direct, brancher `submit` sur un service (Formspree, n8n, API).
export default function Contact({ t }) {
  const c = t.contact, f = c.form;
  useTitle(t, t.nav.contact);
  const [v, setV] = useState({ name: '', company: '', email: '', service: '', message: '' });
  const set = k => e => setV({ ...v, [k]: e.target.value });

  const submit = e => {
    e.preventDefault();
    const subject = `[Atlas NéoDig] ${v.service || f.other} — ${v.company || v.name}`;
    const body = [`${f.name}: ${v.name}`, `${f.company}: ${v.company}`, `${f.email}: ${v.email}`, `${f.service}: ${v.service}`, '', v.message].join('\n');
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <>
      <PageHero back={['/', t.ui.home]} title={c.title} lead={c.lead} />
      <section className="c-sec c-grey">
        <div className="container contact-grid">
          <form className="form" onSubmit={submit}>
            <div className="form-row">
              <Field label={f.name}><input required autoComplete="name" value={v.name} onChange={set('name')} /></Field>
              <Field label={f.company} optional={f.optional}><input autoComplete="organization" value={v.company} onChange={set('company')} /></Field>
            </div>
            <Field label={f.email}><input required type="email" autoComplete="email" dir="ltr" value={v.email} onChange={set('email')} /></Field>
            <fieldset className="field">
              <legend>{f.service}</legend>
              <div className="choices">
                {[...t.services.map(s => s.name), f.other].map(name => (
                  <label key={name} className="choice">
                    <input type="radio" name="service" value={name} checked={v.service === name} onChange={set('service')} />
                    <span>{name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Field label={f.message}><textarea required rows={6} placeholder={f.placeholder} value={v.message} onChange={set('message')} /></Field>
            <div className="form-foot">
              <button type="submit" className="btn btn-primary">{f.send}<Arrow /></button>
              <p className="form-note">{c.note}</p>
              <p className="form-note">{t.privacy.form} <a href="mailto:atlasneodig@gmail.com">atlasneodig@gmail.com</a> · <Link to="/confidentialite">{t.privacy.link}</Link></p>
            </div>
          </form>

          <aside className="contact-side">
            <div>
              <p className="label">{c.direct}</p>
              <dl className="contact-list">
                {EMAIL && <div><dt>{c.email}</dt><dd><a href={'mailto:' + EMAIL} dir="ltr">{EMAIL}</a></dd></div>}
                {SITE && <div><dt>{c.website}</dt><dd><a href={'https://' + SITE} target="_blank" rel="noreferrer" dir="ltr">{SITE}</a></dd></div>}
                {PHONE && <div><dt>Tel.</dt><dd><a href={'tel:' + PHONE.replace(/\s/g, '')} dir="ltr">{PHONE}</a></dd></div>}
                {WHATSAPP && <div><dt>{c.whatsapp}</dt><dd><a href={'https://wa.me/' + WHATSAPP} target="_blank" rel="noreferrer">wa.me/{WHATSAPP}</a></dd></div>}
                <div><dt>{c.location}</dt><dd>{t.ui.offices}</dd></div>
              </dl>
            </div>
            <div>
              <p className="label">{c.nextTitle}</p>
              <ol className="next">{c.next.map((n, i) => <li key={i}><span className="mono step-num">{String(i + 1).padStart(2, '0')}</span>{n}</li>)}</ol>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

function Field({ label, optional, children }) {
  return (
    <label className="field">
      <span className="field-label">{label}{optional && <em> — {optional}</em>}</span>
      {children}
    </label>
  );
}
