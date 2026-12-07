import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    // Les tests E2E tournent contre la stack complète (docker compose up),
    // servie par nginx sur le port 8080.
    baseUrl: process.env.CYPRESS_BASE_URL ?? 'http://localhost:8080',
    supportFile: false,
    video: false,
  },
});
