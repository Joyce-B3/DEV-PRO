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
- `src/utils/` : journalisation et bannière de démarrage.
- `src/config.js` : nom, version et environnement de l'application.

Les données sont conservées en mémoire et sont réinitialisées à chaque
lancement. Toutes les réponses d'erreur sont en JSON; une suppression réussie
renvoie `204 No Content` et n'a donc pas de corps. La collection Postman est
disponible dans `postman/TMP-API-v1.postman_collection.json`. Les tests
s'exécutent avec `npm test`.
