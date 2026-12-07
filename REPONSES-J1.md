Q1. Quels sont les trois dossiers ou fichiers principaux du projet, et le rôle de chacun ?
Les principaux dossiers du projet sont `front` et `api`. Le dossier `front` contient la partie front-end de l'application, développée avec Vue 3 et Vite, avec des tests unitaires Vitest, des tests E2E Cypress et la configuration nginx.
Le dossier `api` gère le côté back-end de l'application : une API REST Express, un stockage dans un fichier JSON, et des tests Vitest + Supertest.
Le fichier `docker-compose.yml` orchestre les deux conteneurs `api` et `front`.

Q2. Lisez front/nginx.conf. Quand le navigateur demande /api/tasks, à qui nginx transmet-il la requête ? Et pour / ?
Quand le navigateur demande /api/tasks, à qui nginx transmet-il la requête ? Et pour / ?
nginx transmet la requête au service `api` via `http://api:3000`.
Pour `/`, il ne transmet rien : il sert directement les fichiers du front compilé.

Q3. Que signifie l'état healthy affiché pour le service api ? Quelle ligne de docker-compose.yml le produit ?
L'état `healthy` signifie que Docker a vérifié que l'API répond correctement. Il est produit par le bloc de code `healthcheck:` du service `api`, par la ligne `test: ["CMD", "wget", "-qO-", "http://127.0.0.1:3000/api/health"]`, qui appelle la route `/api/health` toutes les 10 secondes (`interval: 10s`).

Q4. Pourquoi le service front attend-il que l'API soit healthy avant de démarrer ?
Parce que le serveur nginx dans le service front relaie les requêtes `/api` vers le service `api`. Le front ne démarrera que quand le `healthcheck` de l'API aura réussi. Sans attente, les requêtes vers/api pourraient échouer dès le démarrage.

Q5. Les tâches survivent à docker compose down mais pas à docker compose down -v. Pourquoi ?
Parce que `docker compose down` supprime les conteneurs mais conserve le volume `devboard-data`, où sont stockées les tâches. `docker compose down -v` supprime aussi le volume, donc les tâches sont perdues.

Q6. Le fichier front/Dockerfile contient deux instructions FROM. À quoi sert la première étape, et que contient l'image finale ?
La première étape sert à compiler le front avec Node. L'image finale contient nginx et les fichiers compilés du front.

Q7. À l'étape 5, la version a changé sans toucher au code. Quel est l'intérêt de passer la configuration par des variables d'environnement ?
Après la modification `$env:APP_VERSION="1.0.0"; docker compose up -d`, la version qui affichait « API version dev » affiche maintenant « version 1.0.0 », sans avoir modifié le code. C'est la ligne `const version = process.env.APP_VERSION ?? 'dev';` qui lit la variable, et prend `dev` par défaut si elle n'est pas définie. L'intérêt est de pouvoir changer un réglage sans toucher au code ni reconstruire l'image.

. Quelle différence entre npm ci et npm install ? Pourquoi npm ci convient-il mieux à un pipeline ?
`npm ci` sert à installer le projet en intégration continue, alors que `npm install` sert à l'installer en local. `npm ci` installe exactement les versions écrites dans `package-lock.json`, alors que `npm install` peut choisir des versions plus récentes et modifier ce fichier. Dans un pipeline, `npm ci` convient mieux car il donne toujours la même installation, donc les résultats sont les mêmes à chaque exécution.

Q9. Quels codes de sortie avez-vous obtenus à l'étape 3 ? Comment un outil de CI s'en sert-il ?
J'ai obtenu le code 1 quand j'ai modifié volontairement le code (ajout de `const inutile = 42;`), puis le code 0 après avoir supprimé la ligne. Un outil de CI lit le code de sortie de chaque commande : 0 signifie succès, toute autre valeur signifie échec. En cas d'échec, il arrête le job, les étapes suivantes ne s'exécutent pas et l'auteur est prévenu.

Q10. Les tests de l'API (api/tests/) et ceux du front (front/tests/unit/) ne testent pas la même chose. Pour chacun, dites ce qui est testé et s'il s'agit de tests unitaires ou d'intégration.
Les tests de l'API permettent de tester les routes de l'API (tout le CRUD par exemple et `/api/health`) avec Supertest. Il s'agit de tests d'intégration, car une requête passe par les routes et par le stockage.
Ceux du front testent le code du front-end : ici le composant `TaskItem` (affichage du titre, tâche barrée quand elle est faite, événements `toggle` et `remove`). Ce sont des tests unitaires, car ils vérifient une seule pièce isolée.

Q11. Citez deux avantages de la pull request par rapport à un push direct sur main, même pour un développeur seul.
La pull request permet d'exécuter les tests automatisés (CI) avant la fusion, et de relire le code même si on est seul sur le projet.

Q12. Pourquoi le workflow commence-t-il par actions/checkout ?
Parce que le job tourne sur une machine neuve qui ne contient pas le code. `actions/checkout` récupère le code du dépôt, pour que les étapes suivantes (installation, lint, tests) puissent s'exécuter.

Q13. Quand le lint a échoué, l'étape « Tests » s'est-elle exécutée ? Pourquoi ?
Non, l'étape Tests ne s'est pas exécutée. Le lint a renvoyé un code de sortie différent de 0, donc le job s'est arrêté à la première étape en échec.

Q14. Décrivez, en 4 étapes, votre démarche face à un pipeline rouge.

1. Repérer quel check est rouge et dans quel job.
2. Ouvrir le log et trouver l'étape en échec.
3. Lire l'erreur (fichier, ligne, règle) et corriger.
4. Pousser sur la même branche et vérifier que le check repasse au vert.
