import express from 'express'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { config } from './config.js'
import { teachers } from './data/teachers.js'
import { messages } from './data/messages.js'
import { subjects } from './data/subjects.js'
import { TeacherService } from './services/TeacherService.js'
import { Logger } from './utils/Logger.js'
import { createTeacherRouter } from './routes/teacherRoutes.js'
import { createSubjectRouter } from './routes/subjectRoutes.js'
import { createMessageRouter } from './routes/messageRoutes.js'

export function createApp({ initialTeachers = teachers } = {}) {
  const app = express()
  const teacherService = new TeacherService(
    initialTeachers.map((teacher) => ({ ...teacher })),
  )

  app.use((req, res, next) => {
    Logger.info(`${req.method} ${req.originalUrl}`)
    next()
  })

  app.use(express.json())

  app.get('/', (req, res) => {
    res.json({ message: 'Bienvenue sur TMP API' })
  })

  app.use('/teachers', createTeacherRouter(teacherService))

  app.use('/subjects', createSubjectRouter(subjects))
  app.use('/messages', createMessageRouter(messages))

  app.get('/status', (req, res) => {
    res.json({ status: 'UP' })
  })

  app.get('/about', (req, res) => {
    res.json({
      name: config.appName,
      version: config.version,
      description: 'API de gestion des enseignants TMP',
    })
  })

  app.get('/api', (req, res) => {
    res.json({
      routes: [
        { method: 'GET', path: '/' },
        { method: 'GET', path: '/teachers' },
        { method: 'GET', path: '/teachers/:id' },
        { method: 'POST', path: '/teachers' },
        { method: 'PUT', path: '/teachers/:id' },
        { method: 'DELETE', path: '/teachers/:id' },
        { method: 'GET', path: '/subjects' },
        { method: 'GET', path: '/messages' },
        { method: 'GET', path: '/status' },
        { method: 'GET', path: '/about' },
        { method: 'GET', path: '/api' },
      ],
    })
  })

  app.use((req, res) => {
    res.status(404).json({ error: 'Route introuvable' })
  })

  app.use((error, req, res, next) => {
    const status = error.status ?? 500
    const message =
      status === 400 ? 'Corps JSON invalide' : 'Erreur interne du serveur'

    Logger.error(error.message)
    res.status(status).json({ error: message })
  })

  return app
}

const app = createApp()

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  app.listen(config.port, () => {
    Logger.info(`Serveur démarré sur le port ${config.port}`)
  })
}
