import { Router } from 'express'

export function createTeacherRouter(teacherService) {
  const router = Router()
  const allowedFields = ['nom', 'prenom', 'email', 'bureau']

  function isValidTeacherData(data, requireName = false) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return false
    }

    const fields = Object.keys(data)
    const hasAllowedField = fields.some((field) => allowedFields.includes(field))
    const allFieldsAreAllowed = fields.every((field) =>
      allowedFields.includes(field),
    )
    const valuesAreStrings = fields.every(
      (field) =>
        typeof data[field] === 'string' && data[field].trim().length > 0,
    )

    return (
      hasAllowedField &&
      allFieldsAreAllowed &&
      valuesAreStrings &&
      (!requireName || Boolean(data.nom?.trim()))
    )
  }

  router.get('/', (req, res) => {
    const { bureau } = req.query

    if (bureau !== undefined && typeof bureau !== 'string') {
      return res.status(400).json({ error: 'Le paramètre bureau doit être un texte' })
    }

    const result =
      bureau === undefined
        ? teacherService.findAll()
        : teacherService.findByOffice(bureau)

    return res.json(result)
  })

  router.post('/', (req, res) => {
    if (!isValidTeacherData(req.body, true)) {
      return res.status(400).json({
        error:
          'Les données doivent contenir un nom et uniquement des champs texte autorisés',
      })
    }

    const teacher = teacherService.create(req.body)
    return res.status(201).json(teacher)
  })

  router.get('/:id', (req, res) => {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "L'identifiant doit être un entier positif" })
    }

    const teacher = teacherService.findById(id)

    if (!teacher) {
      return res.status(404).json({ error: `Enseignant ${id} introuvable` })
    }

    return res.json(teacher)
  })

  router.put('/:id', (req, res) => {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "L'identifiant doit être un entier positif" })
    }

    if (!isValidTeacherData(req.body)) {
      return res.status(400).json({
        error: 'Fournissez au moins un champ texte autorisé à modifier',
      })
    }

    const teacher = teacherService.update(id, req.body)

    if (!teacher) {
      return res.status(404).json({ error: `Enseignant ${id} introuvable` })
    }

    return res.json(teacher)
  })

  router.delete('/:id', (req, res) => {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "L'identifiant doit être un entier positif" })
    }

    if (!teacherService.delete(id)) {
      return res.status(404).json({ error: `Enseignant ${id} introuvable` })
    }

    return res.status(204).send()
  })

  return router
}
