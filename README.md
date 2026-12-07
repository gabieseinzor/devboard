# DevBoard

Petite application de gestion de tâches qui sert de **fil rouge** au module Déploiement / DevOps (CDA).

L'application fonctionne déjà. Ton travail cette semaine n'est pas de la développer, mais de l'**industrialiser** : la tester automatiquement, en contrôler la qualité, la livrer sous forme d'image Docker et la déployer sans intervention manuelle.

## Architecture

```
Navigateur ──► front (nginx :8080) ──┬──► fichiers statiques Vue (dist/)
                                     └──► /api/*  ──► api (Node/Express :3000) ──► data/tasks.json
```

| Dossier | Contenu |
|---|---|
| `api/` | API REST Express, stockage dans un fichier JSON, tests Vitest + Supertest |
| `front/` | Front Vue 3 / Vite, tests unitaires Vitest, tests E2E Cypress, config nginx |
| `docker-compose.yml` | Stack complète (front + api + volume de données) |

### Routes de l'API

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/health` | État de l'application et version déployée |
| GET | `/api/tasks` | Liste des tâches |
| POST | `/api/tasks` | Créer une tâche (`{ "title": "..." }`) |
| PATCH | `/api/tasks/:id` | Modifier une tâche (`{ "done": true }`) |
| DELETE | `/api/tasks/:id` | Supprimer une tâche |

## Lancer la stack complète (Docker)

```bash
docker compose up --build
```

Ouvrir http://localhost:8080. Pour afficher une version : `APP_VERSION=1.0.0 docker compose up --build`.

## Travailler en local sans Docker

```bash
# Terminal 1
cd api && npm install && npm run dev

# Terminal 2
cd front && npm install && npm run dev
```

Le front est alors sur http://localhost:5173 (Vite relaie `/api` vers le port 3000).

## Qualité et tests

| Commande (dans `api/` ou `front/`) | Rôle |
|---|---|
| `npm run lint` | Analyse statique du code (ESLint) |
| `npm test` | Tests unitaires / d'intégration (Vitest) |
| `npm run test:coverage` | Tests + rapport de couverture |
| `npm run cy:run` (front, stack lancée) | Tests de bout en bout (Cypress) |
