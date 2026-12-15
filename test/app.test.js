import assert from 'node:assert/strict'
import { once } from 'node:events'
import test from 'node:test'
import { createApp } from '../src/app.js'

test('les routes de l’API répondent avec les données et statuts attendus', async (t) => {
  const server = createApp().listen(0)
  await once(server, 'listening')
  t.after(
    () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()))
      }),
  )

  const address = server.address()
  const baseUrl = `http://127.0.0.1:${address.port}`

  const welcome = await fetch(`${baseUrl}/`)
  assert.equal(welcome.status, 200)
  assert.deepEqual(await welcome.json(), {
    message: 'Bienvenue sur TMP API',
  })

  const teachersResponse = await fetch(`${baseUrl}/teachers`)
  const teachers = await teachersResponse.json()
  assert.equal(teachersResponse.status, 200)
  assert.equal(teachers.length, 3)

  const filteredResponse = await fetch(`${baseUrl}/teachers?bureau=B105`)
  const filteredTeachers = await filteredResponse.json()
  assert.equal(filteredResponse.status, 200)
  assert.deepEqual(
    filteredTeachers.map((teacher) => teacher.id),
    [1, 3],
  )

  const teacherResponse = await fetch(`${baseUrl}/teachers/2`)
  assert.equal(teacherResponse.status, 200)
  assert.equal((await teacherResponse.json()).prenom, 'Marie')

  const invalidIdResponse = await fetch(`${baseUrl}/teachers/invalid`)
  assert.equal(invalidIdResponse.status, 400)

  const missingTeacherResponse = await fetch(`${baseUrl}/teachers/99`)
  assert.equal(missingTeacherResponse.status, 404)
  assert.match((await missingTeacherResponse.json()).error, /99/)

  const statusResponse = await fetch(`${baseUrl}/status`)
  assert.deepEqual(await statusResponse.json(), { status: 'UP' })

  for (const route of ['/subjects', '/messages', '/about', '/api']) {
    const response = await fetch(`${baseUrl}${route}`)
    assert.equal(response.status, 200, `${route} should be available`)
    assert.match(response.headers.get('content-type'), /application\/json/)
  }

  const unknownRoute = await fetch(`${baseUrl}/missing`)
  assert.equal(unknownRoute.status, 404)
  assert.deepEqual(await unknownRoute.json(), { error: 'Route introuvable' })
})

test('les routes POST, PUT et DELETE gèrent le cycle de vie d’un enseignant', async (t) => {
  const server = createApp({ initialTeachers: [] }).listen(0)
  await once(server, 'listening')
  t.after(
    () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()))
      }),
  )

  const baseUrl = `http://127.0.0.1:${server.address().port}`

  const invalidCreate = await fetch(`${baseUrl}/teachers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prenom: 'Paul' }),
  })
  assert.equal(invalidCreate.status, 400)
  assert.match((await invalidCreate.json()).error, /nom/)

  const createResponse = await fetch(`${baseUrl}/teachers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nom: 'Martin',
      prenom: 'Paul',
      email: 'paul.martin@tmp.fr',
      bureau: 'B210',
    }),
  })
  const createdTeacher = await createResponse.json()
  assert.equal(createResponse.status, 201)
  assert.equal(createdTeacher.id, 1)

  const updateResponse = await fetch(
    `${baseUrl}/teachers/${createdTeacher.id}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bureau: 'B211' }),
    },
  )
  const updatedTeacher = await updateResponse.json()
  assert.equal(updateResponse.status, 200)
  assert.equal(updatedTeacher.bureau, 'B211')
  assert.equal(updatedTeacher.nom, 'Martin')

  const missingUpdate = await fetch(`${baseUrl}/teachers/99`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bureau: 'B100' }),
  })
  assert.equal(missingUpdate.status, 404)

  const deleteResponse = await fetch(
    `${baseUrl}/teachers/${createdTeacher.id}`,
    { method: 'DELETE' },
  )
  assert.equal(deleteResponse.status, 204)
  assert.equal(await deleteResponse.text(), '')

  const missingDelete = await fetch(
    `${baseUrl}/teachers/${createdTeacher.id}`,
    { method: 'DELETE' },
  )
  assert.equal(missingDelete.status, 404)

  const invalidJson = await fetch(`${baseUrl}/teachers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"nom":',
  })
  assert.equal(invalidJson.status, 400)
  assert.match(invalidJson.headers.get('content-type'), /application\/json/)
})
