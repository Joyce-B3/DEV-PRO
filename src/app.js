// Importe Express pour créer l'application web.
import express from 'express'
// Convertit l'URL de ce fichier en chemin système.
import { fileURLToPath } from 'node:url'
// Transforme le chemin du script en chemin absolu pour le comparer.
import { resolve } from 'node:path'
// Charge les paramètres de l'application, dont le port du serveur.
import { config } from './config.js'
// Importe les données temporaires des enseignants.
import { teachers } from './data/teachers.js'
// Importe les données temporaires des messages.
import { messages } from './data/messages.js'
// Importe les données temporaires des matières.
import { subjects } from './data/subjects.js'
// Importe la logique métier des enseignants.
import { TeacherService } from './services/TeacherService.js'
// Importe le logger utilisé pour afficher les requêtes.
import { Logger } from './utils/Logger.js'
// Importe le routeur des enseignants.
import { createTeacherRouter } from './routes/teacherRoutes.js'

// Construit l'application Express et configure toutes ses routes.
export function createApp({ initialTeachers = teachers } = {}) {
  // Crée l'application qui recevra les requêtes HTTP.
  const app = express()
  // Crée le service qui accède aux données des enseignants.
  const teacherService = new TeacherService(
    initialTeachers.map((teacher) => ({ ...teacher })),
  )

  // Ce middleware s'exécute avant le traitement de chaque requête.
  app.use((req, res, next) => {
    // Affiche la méthode HTTP et l'adresse demandée.
    Logger.info(`${req.method} ${req.originalUrl}`)
    // Laisse la requête continuer vers sa route.
    next()
  })

  // Analyse le JSON des requêtes et le rend accessible dans req.body.
  app.use(express.json())

  // Répond aux requêtes GET envoyées à la racine du site.
  app.get('/', (req, res) => {
    // Envoie le message de bienvenue au format JSON.
    res.json({ message: 'Bienvenue sur TMP API' })
  })

  // Branche les routes enseignants sous le préfixe /teachers.
  app.use('/teachers', createTeacherRouter(teacherService))

  // Répond avec la liste des matières.
  app.get('/subjects', (req, res) => {
    // Envoie les matières au format JSON.
    res.json(subjects)
  })

  // Répond avec la liste des messages.
  app.get('/messages', (req, res) => {
    // Envoie les messages au format JSON.
    res.json(messages)
  })

  // Route de vérification pour confirmer que l'API fonctionne.
  app.get('/status', (req, res) => {
    // Renvoie un statut JSON simple.
    res.json({ status: 'UP' })
  })

  // Route qui présente les informations de l'application.
  app.get('/about', (req, res) => {
    // Renvoie les informations de configuration au format JSON.
    res.json({
      // Nom défini dans config.js.
      name: config.appName,
      // Version définie dans config.js.
      version: config.version,
      // Description lisible de l'API.
      description: 'API de gestion des enseignants TMP',
    })
  })

  // Route qui liste les adresses disponibles dans cette API.
  app.get('/api', (req, res) => {
    // Chaque entrée indique la méthode HTTP et le chemin d'une route.
    res.json({
      routes: [
        // Page d'accueil.
        { method: 'GET', path: '/' },
        // Liste des enseignants.
        { method: 'GET', path: '/teachers' },
        // Recherche d'un enseignant par identifiant.
        { method: 'GET', path: '/teachers/:id' },
        // Création d'un enseignant.
        { method: 'POST', path: '/teachers' },
        // Modification d'un enseignant.
        { method: 'PUT', path: '/teachers/:id' },
        // Suppression d'un enseignant.
        { method: 'DELETE', path: '/teachers/:id' },
        // Liste des matières.
        { method: 'GET', path: '/subjects' },
        // Liste des messages.
        { method: 'GET', path: '/messages' },
        // État de fonctionnement de l'API.
        { method: 'GET', path: '/status' },
        // Informations de présentation de l'API.
        { method: 'GET', path: '/about' },
        // Liste des routes de l'API.
        { method: 'GET', path: '/api' },
      ],
    })
  })

  // Intercepte les adresses qui ne correspondent à aucune route définie.
  app.use((req, res) => {
    // Répond avec le code HTTP 404 et une erreur au format JSON.
    res.status(404).json({ error: 'Route introuvable' })
  })

  // Renvoie les erreurs de requête, comme un JSON mal formé, au format JSON.
  app.use((error, req, res, next) => {
    const status = error.status ?? 500
    const message =
      status === 400 ? 'Corps JSON invalide' : 'Erreur interne du serveur'

    Logger.error(error.message)
    res.status(status).json({ error: message })
  })

  // Retourne l'application pour la démarrer ou la tester.
  return app
}

// Crée l'application et enregistre ses routes.
const app = createApp()

// Ce test permet de ne démarrer le serveur que si app.js est exécuté directement.
if (
  // Vérifie que Node a reçu un fichier à exécuter.
  process.argv[1] &&
  // Compare le fichier lancé avec ce fichier, après normalisation des chemins.
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  // Démarre le serveur HTTP sur le port configuré.
  app.listen(config.port, () => {
    // Affiche le port lorsque le serveur a fini de démarrer.
    Logger.info(`Serveur démarré sur le port ${config.port}`)
  })
}
