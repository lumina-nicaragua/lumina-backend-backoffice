import { ResponsablePersonSchema, ResponsablePersonUpdate } from '@/infrastructure/schemas/responsable-schema'
import { IResponsableRepository as IResponsableService } from '@/core/interfaces/service/responsable-service'
import { Inject, Service } from 'typedi'
import { ORM } from '@/infrastructure/database'
import { environments } from '@/utils/constanst'
import { ResendEmailAdapter } from '@/infrastructure/adapters/email'
import { LuminaResponsableWelcomeResetEmail } from '@/infrastructure/adapters/email/templates/welcome-responsable-reset'
import { PasswordResetService } from './password-reset-service'
import { ResponsablePerson } from '@/core/interfaces/dtos'
import { InstitutionService } from './institution-service'

@Service()
export class ResponsableService implements IResponsableService {
  @Inject(() => ORM)
  private ORM!: ORM

  @Inject(() => InstitutionService)
  private readonly institutionService!: InstitutionService

  @Inject(() => ResendEmailAdapter)
  private emailService!: ResendEmailAdapter

  @Inject(() => PasswordResetService)
  private passwordResetService!: Pick<PasswordResetService, 'createResetToken'>

  private async sendWelcomeMail(responsable: ResponsablePerson, resetUrl: string) {
    await this.emailService.sendEmail(
      {
        to: responsable.email ?? '',
        subject: 'Bienvenido a Lúmina — Establezca su contraseña',
      },
      LuminaResponsableWelcomeResetEmail({
        name: responsable.fullName,
        email: responsable.email ?? '',
        resetUrl
      })
    )
  }

  async createResponsable(responsable: ResponsablePersonSchema, institutionId: string): Promise<ResponsablePerson> {
    const institution = await this.institutionService.getActiveInstitution(institutionId)
    const ResponsablePersonCreated = await this.ORM.models.ResponsableModel.create({ ...responsable, institution })
    const resetToken = await this.passwordResetService.createResetToken(ResponsablePersonCreated._id.toString(), 'responsable')
    const resetUrl = `${environments.FRONTEND_URL}/reset-password?token=${resetToken}`
    await this.sendWelcomeMail(ResponsablePersonCreated, resetUrl)
    return ResponsablePersonCreated
  }

  async updateResponsable(responsable: ResponsablePersonUpdate) {
    const { _id, ...rest } = responsable
    await this.ORM.models.ResponsableModel.updateOne({ _id }, rest)
  }

  async deleteResponsable(id: string) {
    const deleted = await this.ORM.models.ResponsableModel.findByIdAndDelete(id)
    if (!deleted) throw new Error('Responsable no encontrado')
  }

  async getAllResponsables() {
    return await this.ORM.models.ResponsableModel.find()
  }

  async getResponsableById(_id: string) {
    return await this.ORM.models.ResponsableModel.findById(_id)
  }

  async getActiveResponsable(responsableId: string): Promise<ResponsablePerson> {
    const responsable = await this.ORM.models.ResponsableModel.findById(responsableId)
    if (!responsable) throw 'Responsable no encontrado'
    return responsable
  }

  async getActiveResponsableByEmail(email: string): Promise<ResponsablePerson | null> {
    const responsable = await this.ORM.models.ResponsableModel
      .findOne({ email })
      .select('_id fullName email')
    if (!responsable || !responsable.email) return null
    return responsable
  }

  async updatePassword(_id: string, passwordHash: string): Promise<void> {
    await this.ORM.models.ResponsableModel.updateOne({ _id }, { password: passwordHash })
  }

  async searchResponsable(search: string): Promise<ResponsablePerson[]> {
    return await this.ORM.models.ResponsableModel.find({
      $or: [
        { fullName: { $regex: search, $options: 'i' } },
        { identification: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } },
      ]
    })
  }

  async getResponsablesByCourse(courseId: string): Promise<ResponsablePerson[]> {
    const matricule = await this.ORM.models.MatriculeModel.find({
      course: {
        _id: courseId
      },
      year: new Date().getFullYear()
    })

    const students = await this.ORM.models.StudentModel
      .find({ _id: { $in: matricule.map(m => m.student._id) } })
      .populate('responsable')

    return await this.ORM.models.ResponsableModel.find({
      _id: { $in: students.map(s => s.responsable?._id!) }
    })
  }

  async getActiveResponsableById(responsableId: string): Promise<ResponsablePerson> {
    const responsable = await this.ORM.models.ResponsableModel.findById(responsableId)
    if (!responsable) throw new Error('No se encontró el usuario responsable')
    return responsable
  }
}
