import { Teacher } from '../models/Teacher.js'

export class TeacherService {
  constructor(teachers = []) {
    this.teachers = teachers
  }

  create(teacherData) {
    const id =
      Math.max(0, ...this.teachers.map((teacher) => teacher.id)) + 1
    const teacher = new Teacher(
      id,
      teacherData.nom,
      teacherData.prenom,
      teacherData.email,
      teacherData.bureau,
    )
    this.teachers.push(teacher)
    return teacher
  }

  findAll() {
    return this.teachers
  }

  findById(id) {
    return this.teachers.find((teacher) => teacher.id === id)
  }

  findByOffice(bureau) {
    return this.teachers.filter((teacher) => teacher.bureau === bureau)
  }

  update(id, data) {
    const teacher = this.findById(id)

    if (!teacher) {
      return undefined
    }

    Object.assign(teacher, data)
    return teacher
  }

  delete(id) {
    const index = this.teachers.findIndex((teacher) => teacher.id === id)

    if (index === -1) {
      return false
    }

    this.teachers.splice(index, 1)
    return true
  }

  count() {
    return this.teachers.length
  }

  countByOffice() {
    return this.teachers.reduce((result, teacher) => {
      result[teacher.bureau] = (result[teacher.bureau] || 0) + 1
      return result
    }, {})
  }

  displayStatistics() {
    console.log("Nombre d'enseignants :", this.count())
    console.log('Répartition par bureau :', this.countByOffice())
    console.log(
      'Noms :',
      this.teachers.map((teacher) => `${teacher.prenom} ${teacher.nom}`),
    )
  }
}
