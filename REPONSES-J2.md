Q1. Dans l'onglet Actions, comment les jobs api et front sont-ils disposés sur le graphe de l'exécution ? Pourquoi ?
Dans le graphe d'exécution, les jobs `api` et `front` sont côte à côte : ils s'exécutent en parallèle, sans lien entre eux. Aucun des deux n'a de `needs`, donc rien ne les oblige à s'attendre : GitHub les lance quasiment en même temps, chacun sur sa propre machine.

Q2. Relevez la couverture globale des lignes et celle des branches. Pourquoi celle des branches est-elle nettement plus basse ?
La couverture globale est de 94,33 % pour les lignes et de 69,56 % pour les branches.
Les branches sont plus basses car un `if` compte comme exécuté même si on ne teste qu'un seul cas, alors que les branches comptent le cas vrai et le cas faux : un cas jamais testé fait baisser le pourcentage.

Q3. Dans le rapport HTML, trouvez la ligne rouge de app.js. Quel cas n'est jamais testé ? Quel test faudrait-il écrire ?
Le cas de la suppression d'une tâche inconnue n'est jamais testé. Le chemin « vrai » du `if` n'est jamais pris : c'est la ligne 45 en rouge et l'icône « I » sur la ligne 44.
Il faudrait écrire un test qui envoie `DELETE /api/tasks/` avec un identifiant qui n'existe pas, puis vérifie que l'API répond 404.

Q4. Quel message avez-vous obtenu avec le seuil à 75 ? Quel code de sortie ? Que se passera-t-il dans le pipeline si la couverture passe sous un seuil ?
J'ai obtenu : « ERROR: Coverage for branches (69.56%) does not meet global threshold (75%) ». Le code de sortie est 1. Dans le pipeline, le job `api` deviendra rouge, comme pour un test qui échoue, et la PR ne pourra pas être fusionnée.

Q5. Pourquoi archiver le rapport de couverture avec `if: always()` ? À quoi sert l'artifact ?
Le runner est une machine neuve qui est jetée à la fin du job : sans archivage, le dossier `api/coverage/` disparaît avec elle. Un artifact, c'est un colis que le job dépose avant que la machine soit détruite. L'étape « Archiver le rapport de couverture » prend le dossier `api/coverage/`, le met dans un zip nommé `couverture-api` et le garde 7 jours. C'est le zip que j'ai téléchargé depuis la page de l'exécution, qui contient le rapport HTML.
Avec `if: always()`, l'étape s'exécute même si les tests ou le seuil échouent. C'est justement dans ce cas qu'on a besoin du rapport pour voir quelles lignes ne sont pas couvertes.

Q6. Décrivez en une phrase ce que vérifie chacun des deux scénarios. Pourquoi le titre de la tâche créée contient-il Date.now() ?
Le premier scénario teste la page qui affiche le nom de l'application (DevBoard) et la version : il vérifie que la version affichée n'est pas « ? », donc que le front a bien réussi à interroger l'API.
Le second scénario ajoute une tâche, la coche, puis la supprime, et vérifie à chaque étape que l'affichage change (la tâche apparaît, passe en « done », puis disparaît).
Le Date.now() permet de créer des tâches uniques : le titre est différent à chaque exécution. Les tâches sont enregistrées dans le volume, donc celles des tests précédents peuvent encore exister. Avec un titre unique, Cypress retrouve exactement la tâche créée par ce test, sans la confondre avec une ancienne.

Q7. Pourquoi le job e2e dépend-il des jobs api et front ? Que se passerait-il, en temps et en minutes de calcul, sans ce needs ?
Le job e2e dépend des jobs api et front grâce à la ligne `needs: [api, front]`. Il ne démarre que si le lint et les tests unitaires sont verts. Chaque job tourne sur sa propre machine : e2e ne récupère rien des deux autres, il lance sa propre stack avec `docker compose up -d --build --wait`, qui démarre nginx.
Le job e2e est le plus lent et le plus coûteux en minutes de calcul. Sans `needs`, les trois jobs partiraient en même temps. Si tout est vert, on gagnerait du temps. Mais si api ou front échoue, e2e tournerait quand même et on perdrait des minutes de calcul pour rien.

Q8. Lors de l'échec, quelles étapes du job e2e se sont exécutées après « Lancer Cypress » ? Expliquez pourquoi chacune s'est exécutée ou non.
« Afficher les logs des conteneurs » : elle a `if: failure()`, donc elle s'exécute quand une étape a échoué.
« Publier les captures d'écran » : elle a aussi `if: failure()`, donc elle s'exécute en cas d'échec.
« Arrêter la stack » : elle a `if: always()`, donc elle s'exécute toujours, même après un échec.
Sans `if`, ces étapes auraient été sautées, car après un échec, les étapes suivantes ne s'exécutent pas.

Q9. Pourquoi règle-t-on le nombre d'approbations requises à 0, alors qu'en entreprise on en exige au moins une ?
Parce que je suis seule sur le projet. Une approbation doit venir d'une autre personne que l'auteur de la pull request, et je n'ai pas le droit d'approuver la mienne. Si on exigeait une approbation, je ne pourrais jamais fusionner.
En entreprise, c'est différent, vu qu'il y a des équipes, par précaution et par sécurité, on demande l'approbation d'au moins une ou deux personnes pour relire le code avant la fusion.

Q10. Après avoir créé la règle, vous renommez le job « API - lint et tests » en « API ». Que devient votre prochaine pull request ? Comment corriger ?
La pull request reste bloquée. Le ruleset exige un check nommé « API - lint et tests », mais plus aucun job ne porte ce nom : le check reste en attente et n'est jamais rapporté. Le nouveau job « API » passe au vert, mais il n'est pas obligatoire. Pour corriger, il faut modifier le ruleset dans GitHub : retirer « API - lint et tests » des checks requis et ajouter « API ».