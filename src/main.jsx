import { createRoot } from 'react-dom/client';
import App from './App.jsx';
// Polices hébergées sur le site (pas d'appel à Google Fonts : rien n'est envoyé à un tiers).
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import './styles/main.css';
import './styles/corporate.css';

createRoot(document.getElementById('root')).render(<App />);
