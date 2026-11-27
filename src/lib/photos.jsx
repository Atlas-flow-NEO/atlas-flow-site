// Photos libres de droits (licence Unsplash : usage commercial gratuit, sans attribution obligatoire).
// Servies par le CDN d'Unsplash, redimensionnées à la volée. Pour changer une photo : remplacer l'identifiant.
// Remplacer par de vraies photos de l'équipe et des bureaux dès qu'elles existent.
const IDS = {
  hero: '1766522945099-b24bc438849f',      // Baie et ville la nuit
  team: '1758518731706-be5d5230e5a5',      // Équipe en réunion
  'ai-agents': '1757466762489-52fea38071ad', // Vagues de particules lumineuses
  data: '1551288049-bebda4e38f71',         // Tableaux de bord
  web: '1607799279861-4dd421887fb3',       // Code à l'écran
  odoo: '1586528116022-aeda1613c63d',      // Entrepôt, opérations
  cloud: '1564457461758-8ff96e439e83',     // Centre de données
  marketing: '1724862936518-ae7fcfc052c1', // Réseaux sociaux sur mobile
  team2: '1572021335469-31706a17aaef',     // Collègues autour d'un ordinateur
  // Bureaux (clé = nom de la ville en minuscules, espaces remplacés par des tirets)
  'dar-bouazza': '1740602550120-2689ed89478e', // Côte atlantique, Casablanca-Settat
  'el-jadida': '1660092899629-6b89eda64c8b',   // Océan Atlantique
  settat: '1762369879534-c32c8ae82cbc',        // Plaines agricoles de la Chaouia (vue aérienne)
  marrakech: '1597212618440-806262de4f6b',     // Koutoubia et Atlas enneigé
  agadir: '1638575983086-58cc727a684e',        // Marina d'Agadir
  // Réalisations (clé = 'case-' + slug)
  'case-delivery-tracking': '1566576721346-d4a3b4eaeb55',
  'case-training-platform': '1524178232363-1fb2b075b655',
  'case-document-processing': '1583521214690-73421a1829a9',
};

// Même ordre que les bureaux des fichiers de langue et OFFICE_MAPS (config.js).
export const OFFICE_PHOTOS = ['dar-bouazza', 'el-jadida', 'settat', 'marrakech', 'agadir'];

// Images créées pour le site (Nano Banana / Gemini), servies depuis /media/gen/<clé>-<largeur>.webp.
// Une clé listée ici remplace la photo Unsplash du même nom.
const GEN = new Set(['dar-bouazza', 'el-jadida', 'settat', 'marrakech', 'agadir', 'team', 'team2', 'ai-agents', 'data', 'web', 'odoo', 'cloud', 'marketing', 'case-delivery-tracking', 'case-training-platform', 'case-document-processing']);
const GEN_WIDTHS = [700, 1376];
const gen = (key, w) => `/media/gen/${key}-${w}.webp`;

export const photo = (key, w = 1200, h) => GEN.has(key)
  ? gen(key, w <= 700 ? 700 : 1376)
  : `https://images.unsplash.com/photo-${IDS[key]}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=70`;

export const srcSet = (key, widths = [640, 1080, 1600, 2400], ratio) => GEN.has(key)
  ? GEN_WIDTHS.map(w => `${gen(key, w)} ${w}w`).join(', ')
  : widths.map(w => `${photo(key, w, ratio ? Math.round(w * ratio) : undefined)} ${w}w`).join(', ');

export function Photo({ name, sizes = '100vw', ratio, className, eager }) {
  return (
    <img className={className} src={photo(name, 1200, ratio ? Math.round(1200 * ratio) : undefined)}
      srcSet={srcSet(name, undefined, ratio)} sizes={sizes} alt=""
      loading={eager ? 'eager' : 'lazy'} fetchpriority={eager ? 'high' : undefined} decoding="async" />
  );
}
