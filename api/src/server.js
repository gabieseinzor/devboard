// Point d'entrée : lit la configuration dans les variables d'environnement
// (principe des "12 facteurs" : la config ne vit pas dans le code).
import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 3000);
const dataFile = process.env.DATA_FILE ?? './data/tasks.json';
const version = process.env.APP_VERSION ?? 'dev';

const app = createApp({ dataFile, version });

app.listen(port, '0.0.0.0', () => {
  console.log(`DevBoard API v${version} à l'écoute sur le port ${port}`);
});
