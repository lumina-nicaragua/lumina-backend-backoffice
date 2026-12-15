import { RootTeacherSchema, RootUpdateTeacherSchema, TeacherSchema } from '@/infrastructure/schemas/teacher-schema'
import { Inject, Service } from 'typedi'
import { ORM } from '@/infrastructure/database'
import { InstitutionService } from './institution-service'
import { PasswordResetService } from './password-reset-service'
import { ITeacherRepository } from '@/core/interfaces/service/teacher-service'
import { Institution, Teacher } from '@/core/interfaces/dtos'
import { ResendEmailAdapter } from '@/infrastructure/adapters/email'
import { LuminaTeacherWelcomeResetEmail } from '@/infrastructure/adapters/email/templates/welcome-teacher-reset'
import { environments } from '@/utils/constanst'

@Service()
export class TeacherService implements ITeacherRepository {
  @Inject(() => ORM)
  private readonly orm!: ORM

  @Inject(() => InstitutionService)
  private readonly institutionService!: InstitutionService

  @Inject(() => ResendEmailAdapter)
  private readonly emailService!: ResendEmailAdapter

  @Inject(() => PasswordResetService)
  private readonly passwordResetService!: Pick<PasswordResetService, 'createResetToken'>

  /**
   * Envía un correo de bienvenida al profesor con el enlace para establecer su contraseña
   * @param teacher profesor
   */
  private async sendWelcomeEmail(teacher: Teacher) {
    const resetToken = await this.passwordResetService.createResetToken(teacher._id!.toString(), 'teacher')
    const resetUrl = `${environments.FRONTEND_URL}/reset-password?token=${resetToken}`
    await this.emailService.sendEmail(
      {
        to: teacher.email,
        subject: 'Bienvenido a Lumina — Establezca su contraseña',
      },
      LuminaTeacherWelcomeResetEmail({
        name: teacher.name,
        email: teacher.email,
        resetUrl
      })
    )
  }

  /**
   * Verifica si el correo ya existe en la institución
   * @param email correo del profesor
   * @param institution institución
   */
  private async verifyExistingEmail(email: string, institution: Institution) {
    const existingTeacher = await this.orm.models.TeacherModel.findOne({ email, institution })
    if (existingTeacher) throw new Error('El correo ya existe en la institución', {
      cause: { code: 'TEACHER_EMAIL_EXISTS' }
    })
  }

  /**
   * Crea un nuevo profesor
   * @param institutionId ID de la institución
   * @param payload datos del profesor
   */
  async createTeacher(institutionId: string, payload: TeacherSchema) {
    const { asignatureIds, courseIds, ...dataTeacher } = payload
    const session = await this.orm.startSession()
    session.startTransaction()

    try {
      const institution = await this.institutionService.getActiveInstitution(institutionId)
      await this.verifyExistingEmail(payload.email, institution)

      const asignatures = await this.orm.models.AsignatureModel.find({ _id: { $in: asignatureIds } })
      const courses = await this.orm.models.CourseModel.find({ _id: { $in: courseIds } })
      const [teacher] = await this.orm.models.TeacherModel.create([{ ...dataTeacher, institution, asignatures, courses }], { session })

      await this.orm.models.TeacherAuthModel.create([{ teacher }], { session })
      await this.sendWelcomeEmail(teacher)
      await session.commitTransaction()

      return teacher
    } catch (error) {
      console.log('Error in createTeacher:', error)
      await session.abortTransaction()
      throw error
    } finally {
      await session.endSession()
    }
  }

  async getTeachers(institutionId: string) {
    const teachers = await this.orm.models.TeacherModel
      .find({ institution: { _id: institutionId } })
      .populate('asignatures')
      .populate('courses')
    return teachers
  }

  async getAllTeachers() {
    const teachers = await this.orm.models.TeacherModel
      .find()
      .populate('asignatures')
      .populate('courses')
    return teachers
  }

  async getAllTeachersForRoot(institutionId?: string) {
    const filter = institutionId ? { institution: { _id: institutionId } } : {}
    const teachers = await this.orm.models.TeacherModel
      .find(filter)
      .populate('institution')
      .populate('asignatures')
      .populate('courses')
      .sort({ createdAt: -1 })
    return teachers
  }

  async createTeacherForRoot(payload: RootTeacherSchema) {
    const { institutionId, ...dataTeacher } = payload
    return this.createTeacher(institutionId, {
      ...dataTeacher,
      asignatureIds: [],
      courseIds: []
    })
  }

  async updateTeacherForRoot(_id: string, payload: RootUpdateTeacherSchema) {
    const { institutionId, ...dataTeacher } = payload

    const update: Record<string, unknown> = {}

    Object.entries(dataTeacher).forEach(([key, value]) => {
      if (value !== undefined) update[key] = value
    })

    if (institutionId) {
      const institution = await this.orm.models.InstitutionModel.findById(institutionId)
      if (!institution) throw new Error('Institución no encontrada')
      update.institution = institution
    }

    const teacher = await this.orm.models.TeacherModel
      .findByIdAndUpdate(_id, { $set: update }, { new: true })
      .populate('institution')
      .populate('asignatures')
      .populate('courses')

    if (!teacher) throw new Error('Profesor no encontrado')
    return teacher
  }

  async updateTeacherStatusForRoot(_id: string, status: 'active' | 'inactive') {
    const teacher = await this.orm.models.TeacherModel
      .findByIdAndUpdate(_id, { status }, { new: true })
      .populate('institution')
      .populate('asignatures')
      .populate('courses')

    if (!teacher) throw new Error('Profesor no encontrado')
    return teacher
  }

  async deleteTeacherForRoot(_id: string) {
    const teacher = await this.orm.models.TeacherModel.findByIdAndDelete(_id)
    if (!teacher) throw new Error('Profesor no encontrado')
    await this.orm.models.TeacherAuthModel.deleteMany({ teacher: { _id } })
    return teacher
  }

  async getTeacherById(id: string, institutionId: string) {
    const teacher = await this.orm.models.TeacherModel.findById(id).populate('asignatures')
    const institution = await this.institutionService.getActiveInstitution(institutionId)
    if (!teacher) throw new Error('Profesor no encontrado')
    if (teacher.institution._id?.toString() !== institution._id.toString()) throw new Error('Profesor no encontrado')

    return teacher
  }

  async updateTeacher(institutionId: string, payload: TeacherSchema, _id: string) {
    const { asignatureIds = [], courseIds = [], ...dataTeacher } = payload
    const institution = await this.institutionService.getActiveInstitution(institutionId)
    const asignatures = await this.orm.models.AsignatureModel.find({ _id: { $in: asignatureIds } })
    const courses = await this.orm.models.CourseModel.find({ _id: { $in: courseIds } })
    return await this.orm.models.TeacherModel.findOneAndUpdate({ _id, institution }, { $set: { ...dataTeacher, asignatures, courses } }, { new: true }).populate('asignatures').populate('courses')
  }

  async deleteTeacher(_id: string) {
    await this.orm.models.TeacherModel.findByIdAndDelete(_id)
    await this.orm.models.TeacherAuthModel.deleteMany({ teacher: { _id } })
  }

  async updatePhoto(teacherId: string, imageName: string) {
    return await this.orm.models.TeacherModel.findByIdAndUpdate(teacherId, { photo: imageName }, { new: true })
  }

  async getTeacherByEmail(email: string) {
    const teacher = await this.orm.models.TeacherModel.findOne({ email }).populate('asignatures')
    if (!teacher) throw new Error('Profesor no encontrado')
    if (teacher.status !== 'active') throw new Error('Profesor inactivo')
    return teacher
  }

  async getTeacherMinimalByEmail(email: string) {
    const teacher = await this.orm.models.TeacherModel.findOne({ email }).select('_id name email institution')
    if (!teacher) throw new Error('Profesor no encontrado')
    return teacher
  }

  async getActiveTeacherByEmail(email: string) {
    return await this.orm.models.TeacherModel
      .findOne({ email, status: 'active' })
      .select('_id name email')
  }

  async updatePassword(teacherId: string, passwordHash: string): Promise<void> {
    await this.orm.models.TeacherAuthModel.updateOne(
      { teacher: { _id: teacherId } },
      { password: passwordHash }
    )
  }
}