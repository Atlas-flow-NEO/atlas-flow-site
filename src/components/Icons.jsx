// Icônes au trait, dessinées pour le site (1.5 px, coins arrondis).
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export function Arrow({ size = 16, className = '' }) {
  return <svg {...base} width={size} height={size} viewBox="0 0 16 16" className={'ico-arrow ' + className}><path d="M3 8h10M9 4l4 4-4 4" /></svg>;
}
export function Chevron({ size = 12 }) {
  return <svg {...base} width={size} height={size} viewBox="0 0 12 12" className="ico-chev"><path d="M3 4.5 6 7.5l3-3" /></svg>;
}
export function Plus({ size = 16 }) {
  return <svg {...base} width={size} height={size} viewBox="0 0 16 16"><path d="M8 3v10M3 8h10" /></svg>;
}
export function Check({ size = 16 }) {
  return <svg {...base} width={size} height={size} viewBox="0 0 16 16"><path d="m3.5 8.5 3 3 6-7" /></svg>;
}

// Une icône par expertise.
const SERVICE = {
  'ai-agents': <><path d="M5 7.5A3.5 3.5 0 0 1 8.5 4h11A3.5 3.5 0 0 1 23 7.5v7a3.5 3.5 0 0 1-3.5 3.5H13l-5 4v-4h0A3 3 0 0 1 5 15z" /><path d="M10 11h.01M14 11h.01M18 11h.01" strokeWidth="2.2" /></>,
  data: <><path d="M4 23h20" /><path d="M7 19v-5M12 19V9M17 19v-7M22 19V5" /></>,
  web: <><rect x="3.5" y="5" width="21" height="17" rx="2" /><path d="M3.5 10h21M7 7.5h.01M10 7.5h.01" /><path d="M8 15h7M8 18h4" /></>,
  odoo: <><rect x="4" y="4" width="8.5" height="8.5" rx="1.5" /><rect x="15.5" y="4" width="8.5" height="8.5" rx="1.5" /><rect x="4" y="15.5" width="8.5" height="8.5" rx="1.5" /><circle cx="19.75" cy="19.75" r="4.25" /></>,
  cloud: <><path d="M14 3.5 5 7v6.5c0 5.2 3.8 9.6 9 11 5.2-1.4 9-5.8 9-11V7z" /><path d="m10 14 3 3 5.5-6" /></>,
  marketing: <><path d="M4 11.5v5h4l9 5V6.5l-9 5z" /><path d="M8 16.5 9.5 23h3l-1.2-5.2" /><path d="M21 11a4 4 0 0 1 0 6" /></>,
};
export function ServiceIcon({ slug, size = 28 }) {
  return <svg {...base} width={size} height={size} viewBox="0 0 28 28">{SERVICE[slug]}</svg>;
}

export function Logo() {
  return (
    <span className="logo">
      {/* Marque de la charte : les sommets de l'Atlas et la ligne de flux, lime sur Nuit. */}
      <svg viewBox="0 0 64 64" width="34" height="34" fill="none" stroke="var(--lime)" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 46L22 17L33 35L42 23L57 46" />
        <path d="M7 56C15 50 21 62 30 56C39 50 45 62 57 56" />
        {[[22, 17], [33, 35], [42, 23]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="4" fill="var(--night)" />)}
        <circle cx="7" cy="46" r="3" fill="var(--lime)" stroke="none" />
        <circle cx="57" cy="46" r="3" fill="var(--lime)" stroke="none" />
      </svg>
      <span className="logo-word">Atlas NéoDig</span>
    </span>
  );
}
