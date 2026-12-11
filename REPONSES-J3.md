Q1. Relevez les notes de fiabilité (Reliability), de sécurité (Security) et de maintenabilité (Maintainability) de DevBoard, ainsi que le verdict du quality gate.
Fiabilité (Reliability) : A, avec 0 issue ouverte.
Sécurité (Security) : C, avec 6 issues ouvertes.
Maintenabilité (Maintainability) : A, avec 0 issue ouverte.
Quality gate (« Sonar way ») : Passed. Il ne juge que le code nouveau, et il n'y a aucune nouvelle issue. Il passe donc, même si la sécurité est notée C sur l'ensemble du code.

Q2. Qu'a répondu docker compose exec api whoami ? Pourquoi est-il préférable que l'API ne tourne pas en root ?
La commande a répondu `node`. Il vaut mieux que l'API ne tourne pas en root : si quelqu'un trouve une faille dans l'API, il obtient seulement les droits d'un utilisateur limité, et pas ceux de root, qui peut tout modifier dans le conteneur.

Q3. Que se serait-il passé sans le docker compose down -v de l'étape 2 ? Pourquoi ?
L'ancien volume `devboard-data` aurait été conservé. Il avait été créé quand l'API tournait en root, donc ses fichiers appartenaient à root. Avec la nouvelle image, l'API tourne avec l'utilisateur `node`, qui n'a pas le droit d'écrire dans ce volume. L'ajout d'une tâche aurait échoué avec une erreur de permission, parce que l'API n'aurait pas pu écrire dans le fichier de données.

Q4. Quelle était la taille de l'image de l'API avant et après ? Qu'est-ce qui explique la différence ?
Avant : 263 Mo. Après : 260 Mo (en espace disque). La différence est très faible, environ 3 Mo. Supprimer npm n'a pas fait beaucoup diminuer la taille, parce que ses fichiers font partie des couches de l'image de base : les retirer dans une couche suivante ne libère pas l'espace des couches précédentes. De plus, `apk upgrade` ajoute des mises à jour. Le vrai bénéfice est la sécurité : il y a moins d'outils dans l'image finale, donc moins de failles possibles et moins de choses qu'un attaquant peut utiliser.

Q5. Comparez les deux résultats. Où se trouvent les failles éventuelles, et menacent-elles les utilisateurs de DevBoard ? Pourquoi cela change-t-il l'urgence de la correction ?
Avec `npm audit`, on trouve 2 failles dans `api/` et 6 dans `front/`. Avec `npm audit --omit=dev`, on en trouve 0 dans les deux. Les failles sont donc seulement dans les outils de développement (lint, tests), qui ne sont pas dans les images livrées.
Elles ne menacent donc pas les utilisateurs de DevBoard, car ce code n'est jamais exécuté en production. La correction est moins urgente. Une faille dans une dépendance de production serait urgente, car les utilisateurs y seraient exposés.

Q6. Quels tags portent vos deux images ? D'où vient chacun, et pourquoi le v du tag Git a-t-il disparu ?
Les deux images (devboard-api et devboard-front) portent trois tags : `1.0.0`, `1.0` et `latest`.
- `1.0.0` vient de la règle `type=semver,pattern={{version}}` de l'action docker/metadata-action, qui calcule le tag à partir du tag Git `v1.0.0`.
- `1.0` vient de la règle `type=semver,pattern={{major}}.{{minor}}`.
- `latest` n'est pas écrit dans mon workflow : l'action l'ajoute toute seule quand on pousse un tag de version.
Le `v` a disparu parce que, dans les règles semver, `{{version}}` et `{{major}}.{{minor}}` donnent seulement les chiffres de la version : le `v` n'est qu'un préfixe du tag Git, pas une partie du numéro de version.

Q7. Pourquoi la publication sur GHCR n'a-t-elle demandé la création d'aucun secret ? Que se passerait-il si le job n'avait pas la permission packages: write ?
Le `GITHUB_TOKEN` est fourni automatiquement par GitHub à chaque exécution du workflow : je n'ai rien eu à créer. La permission `packages: write` est nécessaire pour publier sur GHCR. Sans elle, la publication de l'image est refusée.

Q8. Quelle version affiche /api/health ? Pourquoi, alors que vous n'avez passé aucune variable d'environnement au lancement ?
La version 1.0.0 vient de l'argument de build `APP_VERSION`, qui est copié dans l'image au moment de sa construction. Elle est donc dans l'image elle-même, et `/api/health` la renvoie.


Q9. Quels paquets vulnérables Trivy a-t-il trouvés, avec quelle gravité et quelle version corrigée ? Retrouvez-vous les paquets signalés par npm audit ? Qu'est-ce qui a été publié pour l'API ?
Trivy a trouvé 7 failles de gravité HAUTE (0 critique), à cause d'express 4.17.1. Par exemple :
- body-parser 1.19.0, corrigé en 1.20.3 ;
- path-to-regexp 0.1.7, corrigé en 0.1.12 ;
- qs 6.7.0, corrigé en 6.2.4 ou plus.
Ce sont les mêmes paquets que ceux signalés par `npm audit` (body-parser, path-to-regexp, qs).
Rien n'a été publié pour l'API : Trivy a échoué, le job est devenu rouge et l'étape de publication n'a pas été exécutée.

Q10. Quelles sont les trois sources surveillées par ce fichier ? Pourquoi est-il utile de surveiller aussi les actions GitHub, alors qu'elles sont désignées par une empreinte fixe ?
Le fichier surveille trois sources : les dépendances npm (api et front), les images Docker (les Dockerfile de api et front) et les actions GitHub (les workflows).
Surveiller les actions GitHub reste utile même si elles sont figées sur une empreinte (SHA) : une empreinte ne change jamais, donc l'action ne se met jamais à jour toute seule et peut garder une faille connue. Dependabot propose une PR avec la nouvelle empreinte, et je décide de l'accepter.

Q11. La branche test/scan-rouge contenait une version d'Express pleine de failles. Pourquoi Dependabot n'a-t-il émis aucune alerte ?
Dependabot ne regarde que la branche par défaut (main). La branche test/scan-rouge n'a jamais été fusionnée dans main : son express vulnérable n'y était donc pas, et Dependabot ne l'a pas vu. C'est Trivy, lancé sur l'image construite, qui l'a détecté.

Q12. Quel verdict SonarQube Cloud a-t-il rendu, et pour quelle condition ? Pourquoi ESLint n'a-t-il rien signalé ? La fusion était-elle bloquée ?
SonarQube Cloud a fait échouer le quality gate : la note de fiabilité (Reliability) du code nouveau est C, alors qu'il faut A. Il signale que la fonction `libelle` renvoie toujours la même valeur ('Terminée'), que `done` soit vrai ou faux, et que les deux branches du `if` sont identiques (lignes 65 et 70 de `api/src/store.js`).
ESLint ne voit pas ce bug : le code est valide et respecte ses règles de style. SonarQube analyse en plus la logique du code (la même valeur dans tous les cas est probablement une erreur).
Le lint est resté vert, et seul SonarQube a prévenu avant que ce bug arrive dans main.