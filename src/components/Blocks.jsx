import { Link } from '../lib/router.jsx';
import { Arrow, Check, ServiceIcon } from './Icons.jsx';
import { Photo } from '../lib/photos.jsx';

// En-tête des pages intérieures : fil d'Ariane, titre, chapeau.
export function PageHead({ t, crumbs = [], title, lead, children, image }) {
  return (
    <section className={'phead' + (image ? ' phead-photo theme-dark' : '')}>
      {image && <><Photo name={image} eager className="phead-img" /><div className="photo-shade" /></>}
      <div className="container">
        <nav aria-label="Breadcrumb" className="crumbs">
          <ol>
            <li><Link to="/">{t.ui.home}</Link></li>
            {crumbs.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
            <li aria-current="page">{title}</li>
          </ol>
        </nav>
        <h1 className="display phead-title">{title}</h1>
        {lead && <p className="phead-lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

export function SectionHead({ index, label, title, lead, action }) {
  return (
    <div className="shead">
      <p className="label">{index && <span className="label-num">{index}</span>}{label}</p>
      <div className="shead-main">
        <h2 className="display shead-title">{title}</h2>
        {(lead || action) && <div className="shead-side">{lead && <p>{lead}</p>}{action}</div>}
      </div>
    </div>
  );
}

export function CtaBand({ t }) {
  return (
    <section className="cta theme-dark">
      <div className="container cta-in">
        <h2 className="display cta-title">{t.cta.title}</h2>
        <div className="cta-side">
          <p>{t.cta.text}</p>
          <Link to="/contact" className="btn btn-primary">{t.cta.btn}<Arrow /></Link>
        </div>
      </div>
    </section>
  );
}

export function ServiceCard({ s, t }) {
  return (
    <Link to={'/services/' + s.slug} className="svc">
      <div className="svc-img"><Photo name={s.slug} ratio={0.66} sizes="(max-width: 900px) 100vw, 33vw" /></div>
      <span className="svc-ico"><ServiceIcon slug={s.slug} /></span>
      <h3 className="svc-name">{s.name}</h3>
      <p className="svc-short">{s.short}</p>
      <ul className="svc-list">{s.offer.slice(0, 4).map(o => <li key={o[0]}>{o[0]}</li>)}</ul>
      <span className="link-arrow">{t.ui.learn}<Arrow /></span>
    </Link>
  );
}

export function CaseCard({ c, t }) {
  return (
    <Link to={'/work/' + c.slug} className="case">
      <div className="case-visual"><CaseVisual kind={c.kind} /></div>
      <p className="case-sector">{c.sector}</p>
      <h3 className="case-name">{c.name}</h3>
      <p className="case-summary">{c.summary}</p>
      <span className="link-arrow">{t.ui.viewCase}<Arrow /></span>
    </Link>
  );
}

export function CheckList({ items }) {
  return <ul className="checks">{items.map(i => <li key={i}><Check />{i}</li>)}</ul>;
}

// Schémas d'interface pour illustrer chaque projet (pas de captures clients : projets confidentiels).
export function CaseVisual({ kind }) {
  if (kind === 'delivery') {
    const rows = [['AF-2041', 'Casablanca', 'transit', '249'], ['AF-2040', 'Agadir', 'done', '180'], ['AF-2039', 'Fès', 'return', '320'], ['AF-2038', 'Tanger', 'done', '95']];
    return (
      <div className="viz viz-table" dir="ltr" aria-hidden="true">
        <div className="viz-bar"><span>Shipments</span><span className="viz-btn">Print labels</span></div>
        {rows.map(([id, city, st, amt]) => (
          <div key={id} className="viz-row"><span className="mono">{id}</span><span>{city}</span><span className={'dot dot-' + st} /><span className="mono viz-amt">{amt} MAD</span></div>
        ))}
      </div>
    );
  }
  if (kind === 'training') {
    const rows = [['S. Benali', 82], ['Y. El Idrissi', 64], ['H. Ouazzani', 91], ['M. Tazi', 47]];
    return (
      <div className="viz viz-table" dir="ltr" aria-hidden="true">
        <div className="viz-bar"><span>Students · Cohort B</span><span className="mono">4 / 32</span></div>
        {rows.map(([n, p]) => (
          <div key={n} className="viz-row viz-row-progress"><span>{n}</span><span className="viz-progress"><i style={{ width: p + '%' }} /></span><span className="mono">{p}%</span></div>
        ))}
      </div>
    );
  }
  return (
    <div className="viz viz-docs" dir="ltr" aria-hidden="true">
      <div className="viz-doc"><i /><i /><i /><i className="short" /><i /><i className="short" /></div>
      <svg className="viz-flow" viewBox="0 0 48 12"><path d="M2 6h40M37 2l5 4-5 4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
      <div className="viz-fields">
        <div><span>type</span><b>invoice</b></div>
        <div><span>number</span><b className="mono">2024-118</b></div>
        <div><span>total</span><b className="mono">12 450 MAD</b></div>
        <div><span>confidence</span><b className="mono">0.97</b></div>
      </div>
    </div>
  );
}

// Démonstration de l'accueil : un message WhatsApp qualifié puis enregistré.
export function HeroDemo({ t }) {
  const d = t.home.demo;
  return (
    <figure className="demo">
      <div className="demo-card">
        <div className="demo-top" dir="ltr">
          <span className="demo-channel"><span className="demo-dot" />{d.channel}</span>
          <span className="mono">{d.time}</span>
        </div>
        <div className="demo-chat" dir="ltr">
          <p className="bubble in">Salam, bghit n3ref taman dyal livraison l Agadir?</p>
          <p className="bubble out">Wa 3likom salam! Livraison l Agadir: 35 DH, f 24 ta 48 sa3a. Nsjjel lik commande daba?</p>
          <p className="bubble in">Ah, 3afak.</p>
        </div>
        <div className="demo-result">
          <div className="demo-result-head"><span className="label">{d.lead}</span><span className="demo-badge"><Check size={14} />{d.crm}</span></div>
          <dl>{d.fields.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
      </div>
      <figcaption>{t.home.demoCaption}</figcaption>
    </figure>
  );
}
