import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // En développement, l'assistant (/api) est celui du serveur en ligne.
  server: {
    proxy: { '/api': { target: 'https://atlasneodig.com', changeOrigin: true } },
  },
});
