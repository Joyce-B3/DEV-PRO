# TMP Backend

Backend pédagogique en Node.js et Express pour la gestion d'enseignants.

## Démarrer

Depuis le dossier `tmp-backend` :

```sh
npm start
```

Le serveur écoute sur le port `3000` par défaut. La variable d'environnement
`PORT` permet de choisir un autre port. Le point d'entrée est `src/app.js`.

## Routes

- `GET /` : message de bienvenue.
- `GET /teachers` : liste des enseignants.
- `GET /teachers?bureau=B105` : filtre par bureau.
- `GET /teachers/:id` : enseignant par identifiant.
- `POST /teachers` : crée un enseignant; le corps JSON doit contenir `nom`.
- `PUT /teachers/:id` : modifie les champs fournis dans le corps JSON.
- `DELETE /teachers/:id` : supprime un enseignant et renvoie `204` sans contenu.
- `GET /subjects` et `GET /messages` : données temporaires.
- `GET /status`, `GET /about` et `GET /api` : informations de l'API.

## Structure

- `src/models/Teacher.js` : modèle de données d'un enseignant.
- `src/services/TeacherService.js` : création, recherche et statistiques.
- `src/data/teachers.js` : données temporaires en mémoire.
- `src/routes/teacherRoutes.js` : routes HTTP des enseignants.
- `src/routes/subjectRoutes.js` : route HTTP des matières.
- `src/routes/messageRoutes.js` : route HTTP des messages.
- `prisma/schema.prisma` : modèles relationnels Teacher, Subject et Message.
- `prisma/migrations/` : historique de création et d'évolution de la base.
- `src/utils/` : journalisation et bannière de démarrage.
- `src/config.js` : nom, version et environnement de l'application.

Les routes utilisent encore les données en mémoire; la base Prisma est préparée
pour les prochaines séances et n'est pas encore branchée aux routes. MySQL
tourne dans Docker et la connexion locale est configurée dans `.env` (copier
`.env.example` et remplacer les identifiants pour la recréer).

## Prisma

```sh
npm run db:migrate -- --name init
npm run db:generate
```

Les migrations mettent à jour la base MySQL `tmp_backend`; `tmp_backend_shadow`
est la base temporaire séparée utilisée par Prisma pendant le développement
des migrations. Le fichier `.env` contenant les identifiants reste local et
n'est pas versionné. Pour visualiser les tables, lancer `npx prisma studio`.

Toutes les réponses d'erreur sont en JSON; une suppression réussie renvoie
`204 No Content` et n'a donc pas de corps. La collection Postman est disponible
dans `postman/TMP-API-v1.postman_collection.json`. Les tests s'exécutent avec
`npm test`.
