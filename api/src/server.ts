// Point d'entrée : charge .env, crée l'application et écoute le port.
import './env.ts';
import { createApp } from './app.ts';

const port = Number(process.env.PORT ?? 3000);
createApp().listen(port, () => {
  console.log(`API CampusPrêt prête : http://localhost:${port}/api/v1`);
});
