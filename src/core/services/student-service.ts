import { Course, Institution, Student } from '@/core/interfaces/dtos'
import { StudentSchema, StudentUpdateSchema, AssignToCourseSchema } from '@/infrastructure/schemas/student-schema'
import { Service, Inject } from 'typedi'
import { IStudentService } from '@/core/interfaces/service/student-service'
import { ORM } from '@/infrastructure/database'
import { ClientSession } from 'mongoose'
import { InstitutionService } from './institution-service'
import { ResponsableService } from './responsable-service'
import { CourseService } from './course-service'

@Service()
export class StudentService implements IStudentService {
  @Inject(() => ORM)
  private ORM!: ORM

  @Inject(() => InstitutionService)
  private readonly institutionService!: InstitutionService

  @Inject(() => ResponsableService)
  private readonly responsableRepository!: ResponsableService

  @Inject(() => CourseService)
  private readonly courseService!: CourseService

  @Inject(() => StudentService)
  private readonly studentService!: StudentService

  @Inject(() => ResponsableService)
  private readonly responsablePersonService!: ResponsableService

  private async findEnrollment(courseId: string, institutionId: string) {
    const enrollment = await this.ORM.models.EnrollmentModel.
      findOne({
        courses: {
          _id: courseId,
          institution: {
            _id: institutionId
          }
        }
      })

    if (!enrollment) throw new Error('La matrícula no se encuentra')

    return enrollment
  }

  private async createMatricule({ course, institution, student, session }: { course: Course, institution: Institution, student: Student, session: ClientSession }): Promise<void> {
    const enrollment = await this.findEnrollment(course._id!, institution._id!)

    await this.ORM.models.MatriculeModel.create(
      [{
        student,
        institution,
        course,
        enrollment
      }],
      { session }
    )
  }

  async createStudent(student: StudentSchema, institutionId: string): Promise<Student> {
    const { responsableId, courseId, ...rest } = student
    const session = await this.ORM.startSession()
    session.startTransaction()

    try {
      const institution = await this.institutionService.getActiveInstitution(institutionId)
      const responsable = await this.responsableRepository.getActiveResponsable(responsableId)
      const course = await this.courseService.getActiveCourse(courseId)

      const [student] = await this.ORM.models.StudentModel.create(
        [{ ...rest, responsable, institution }],
        { session }
      )

      await this.createMatricule({ course, institution, student, session })
      await session.commitTransaction()
      return student
    } catch (error) {
      await session.abortTransaction()
      throw error
    } finally {
      await session.endSession()
    }
  }

  async updateStudent(student: StudentUpdateSchema, institutionId: string, studentId: string) {
    const institution = await this.institutionService.getActiveInstitution(institutionId)
    return await this.ORM.models.StudentModel.updateOne({ _id: studentId, institution }, student)
  }

  async deleteStudent(_id: string, institutionId: string) {
    const institution = await this.institutionService.getActiveInstitution(institutionId)

    await this.ORM.models.StudentModel.deleteOne({ _id, institution })
  }

  async getAllStudents(institutionId: string) {
    return await this.ORM.models.StudentModel
      .find({ institution: { _id: institutionId } })
      .populate('responsable')
  }

  async getAllStudentsByCourse(courseId: string, institutionId: string) {
    const institution = await this.institutionService.getActiveInstitution(institutionId)
    const course = await this.courseService.getActiveCourse(courseId)

    const matricules = await this.ORM.models.MatriculeModel
      .find({ course, institution })

    const studentsIds = matricules.map(matricule => matricule.student.toString())

    return await this.ORM.models.StudentModel.find({ _id: { $in: studentsIds } }).populate('responsable')
  }

  async assignStudentToCourse({ courseId, studentId }: AssignToCourseSchema, institutionId: string): Promise<void> {
    const institution = await this.institutionService.getActiveInstitution(institutionId)
    const course = await this.courseService.getActiveCourse(courseId)
    const student = await this.getActiveStudent(studentId, institutionId)

    const matricule = await this.ORM.models.MatriculeModel.findOne({ student, institution })
    if (!matricule) throw 'El estudiante no está asignado a esta institución'

    await this.ORM.models.MatriculeModel.updateOne({ _id: matricule._id }, { course })
  }

  async getStudentById(_id: string, institutionId: string) {
    await this.institutionService.getActiveInstitution(institutionId)
    return await this.ORM.models.StudentModel.findOne({ _id }).populate('responsable')
  }

  async getActiveStudent(studentId: string, institutionId: string): Promise<Student> {
    const institution = await this.institutionService.getActiveInstitution(institutionId)
    const student = await this.studentService.getActiveStudent(studentId, institutionId)

    const matricule = await this.ORM.models.MatriculeModel.findOne({ student, institution })
    if (!matricule) throw new Error('El estudiante no está asignado a esta institución')
    if (matricule.status !== 'active') throw new Error('El estudiante no está activo')

    return student
  }

  async getStudentRepresentative(studentId: string, institutionId: string) {
    const student = await this.getActiveStudent(studentId, institutionId)

    const responsable = await this.ORM.models.ResponsableModel.findById(student.responsable!._id)
    if (!responsable) throw new Error('Responsable no encontrado')

    return responsable.toJSON()
  }

  async getStudentsRepresentatives(studentsIds: string[], institutionId: string) {
    const institution = await this.institutionService.getActiveInstitution(institutionId)

    const students = await this.ORM.models.StudentModel.find({ _id: { $in: studentsIds }, institution })
    if (!students) throw new Error('Estudiantes no encontrados')

    const responsablesIds = students.map(student => student.responsable!.toString())

    return await this.ORM.models.ResponsableModel.find({ _id: { $in: responsablesIds }, institution })
  }

  async getMinimalStudentsByIds(studentsIds: string[], institutionId: string) {
    const institution = await this.institutionService.getActiveInstitution(institutionId)

    return await this.ORM.models.StudentModel
      .find({ _id: { $in: studentsIds }, institution })
      .select('_id firstName lastName')
  }

  async getStudensByResponsable(responsableId: string) {
    const responsable = await this.responsablePersonService.getActiveResponsable(responsableId)

    return await this.ORM.models.StudentModel.find({
      responsable
    })
  }

  async getActiveMatriculeForStudent(studentId: string, responsableId: string) {
    const responsable = await this.responsablePersonService.getActiveResponsable(responsableId)
    const student = await this.ORM.models.StudentModel.findOne({ _id: studentId, responsable })
    if (!student) throw new Error('Estudiante no encontrado')

    return await this.ORM.models.MatriculeModel
      .findOne({ student: { _id: student._id }, status: 'active' })
      .sort({ createdAt: -1 })
      .populate('course')
      .populate('institution')
  }
}