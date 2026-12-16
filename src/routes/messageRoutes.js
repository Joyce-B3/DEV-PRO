import { Router } from 'express'

export function createMessageRouter(messages) {
  const router = Router()

  router.get('/', (req, res) => {
    res.json(messages)
  })

  return router
}
