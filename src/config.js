// Coordonnées affichées sur le site (source : brochure 2026). Laisser une valeur vide ('') la masque partout.
export const BRAND = 'Atlas NéoDig';
export const EMAIL = 'atlasneodig@gmail.com';
export const SITE = 'atlasneodig.com';
export const PHONE = '';                        // ex. '+212 6 12 34 56 78'
export const WHATSAPP = '';                     // numéro au format international sans + ni espaces, ex. '212612345678'
// Lien carte de chaque bureau, dans l'ordre des bureaux des fichiers de langue.
export const OFFICE_MAPS = ['Dar Bouazza', 'El Jadida', 'Settat', 'Marrakech', 'Agadir']
  .map(city => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(city + ', Morocco'));
