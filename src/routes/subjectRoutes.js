import { Router } from 'express'

export function createSubjectRouter(subjects) {
  const router = Router()

  router.get('/', (req, res) => {
    res.json(subjects)
  })

  return router
}
