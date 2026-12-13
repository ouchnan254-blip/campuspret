import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Le navigateur appelle /api/v1/... sur l'origine de Vite ; le proxy renvoie
// vers l'API CampusPrêt (pas de CORS en développement).
const target = process.env.API_TARGET ?? 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': { target, changeOrigin: true } } },
  preview: { port: 4173, proxy: { '/api': { target, changeOrigin: true } } },
});
