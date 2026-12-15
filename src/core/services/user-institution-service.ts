import {
  CreateUserInstitutionSchema,
  DeleteUserInstitutionSchema,
  InstitutionUserStatus,
  RootUpdateUserInstitutionSchema,
  UpdateUserInstitutionSchema
} from '@/infrastructure/schemas/user-institution-schema'
import { createHash } from '@/utils/encrypt'
import { environments } from '@/utils/constanst'
import { ResendEmailAdapter } from '@/infrastructure/adapters/email'
import { LuminaInstitutionUserWelcomeResetEmail } from '@/infrastructure/adapters/email/templates/welcome-institution-user-reset'
import { PasswordResetService } from './password-reset-service'
import { Inject, Service } from 'typedi'
import { ORM } from '@/infrastructure/database'
import { InstitutionService } from './institution-service'

const PUBLIC_FIELDS = { password: 0, createdAt: 0, updatedAt: 0 } as const

@Service()
export class UserInstitutionService {
  @Inject(() => ORM)
  private readonly orm!: ORM

  @Inject(() => InstitutionService)
  private readonly institutionService!: InstitutionService

  @Inject(() => ResendEmailAdapter)
  private readonly emailService!: ResendEmailAdapter

  @Inject(() => PasswordResetService)
  private readonly passwordResetService!: Pick<PasswordResetService, 'createResetToken'>

  private async assertEmailAvailable(email: string, excludeId?: string) {
    const existing = await this.orm.models.UserInstitutionModel.findOne({
      email,
      ...(excludeId ? { _id: { $ne: excludeId } } : {})
    })

    if (existing) throw new Error('El correo ya está registrado')
  }

  async createUserInstitution(payload: CreateUserInstitutionSchema) {
    const { institutionId, status, ...rest } = payload
    const session = await this.orm.startSession()
    session.startTransaction()

    try {
      const institution = await this.orm.models.InstitutionModel.findById(institutionId)
      if (!institution) throw new Error('Institución no encontrada')

      await this.assertEmailAvailable(rest.email)

      const createData: Record<string, unknown> = {
        ...rest,
        status: status ?? 'active',
        institution
      }
      const [userInstitution] = await this.orm.models.UserInstitutionModel.create([createData], { session })

      const resetToken = await this.passwordResetService.createResetToken(userInstitution._id.toString(), 'institution_user')
      const resetUrl = `${environments.FRONTEND_URL}/reset-password?token=${resetToken}`

      await this.emailService.sendEmail(
        {
          to: rest.email,
          subject: 'Bienvenido a Lúmina — Establezca su contraseña',
        },
        LuminaInstitutionUserWelcomeResetEmail({
          name: rest.name,
          email: rest.email,
          resetUrl
        })
      )

      await session.commitTransaction()
      await session.endSession()

      return await this.orm.models.UserInstitutionModel
        .findById(userInstitution._id)
        .select({ password: 0 })
        .populate('institution')

    } catch (error) {
      await session.abortTransaction()
      throw error
    } finally {
      await session.endSession()
    }
  }

  async updateUserInstitution(payload: UpdateUserInstitutionSchema) {
    const { _id, ...rest } = payload
    const update: Record<string, unknown> = { ...rest }

    if (rest.email) await this.assertEmailAvailable(rest.email, _id)
    const userInstitution = await this.orm.models.UserInstitutionModel
      .findByIdAndUpdate(_id, { $set: update }, { new: true })
      .select({ password: 0 })
      .populate('institution')

    if (!userInstitution) throw new Error('Usuario de institución no encontrado')
    return userInstitution
  }

  async updateUserInstitutionForRoot(payload: RootUpdateUserInstitutionSchema) {
    const { _id, institutionId, ...rest } = payload
    const update: Record<string, unknown> = {}

    Object.entries(rest).forEach(([key, value]) => {
      if (value !== undefined) update[key] = value
    })

    if (rest.email) await this.assertEmailAvailable(rest.email, _id)
    if (institutionId) {
      const institution = await this.orm.models.InstitutionModel.findById(institutionId)
      if (!institution) throw new Error('Institución no encontrada')
      update.institution = institution
    }

    const userInstitution = await this.orm.models.UserInstitutionModel
      .findByIdAndUpdate(_id, { $set: update }, { new: true })
      .select({ password: 0 })
      .populate('institution')

    if (!userInstitution) throw new Error('Usuario de institución no encontrado')
    return userInstitution
  }

  async updateUserInstitutionStatus(_id: string, status: InstitutionUserStatus) {
    const userInstitution = await this.orm.models.UserInstitutionModel
      .findByIdAndUpdate(_id, { status }, { new: true })
      .select({ password: 0 })
      .populate('institution')

    if (!userInstitution) throw new Error('Usuario de institución no encontrado')
    return userInstitution
  }

  async deleteUserInstitution(payload: DeleteUserInstitutionSchema) {
    const { _id } = payload
    const userInstitution = await this.orm.models.UserInstitutionModel
      .findByIdAndDelete(_id)
      .select({ password: 0 })
    if (!userInstitution) throw new Error('Usuario de institución no encontrado')
    return userInstitution
  }

  async deleteUserInstitutionForRoot(_id: string) {
    const userInstitution = await this.orm.models.UserInstitutionModel
      .findByIdAndDelete(_id)
      .select({ password: 0 })
    if (!userInstitution) throw new Error('Usuario de institución no encontrado')
    return userInstitution
  }

  async getUserByEmailAndPassword(email: string, password: string) {
    const userInstitution = await this.orm.models.UserInstitutionModel
      .findOne({
        email,
        password: createHash(password)
      })
      .select(PUBLIC_FIELDS)
    return userInstitution
  }

  async getUserInstitutionById(id: string) {
    const userInstitution = await this.orm.models.UserInstitutionModel
      .findById(id)
      .select({ password: 0 })
      .populate('institution')
    return userInstitution
  }

  async getAllUserInstitutions() {
    const userInstitutions = await this.orm.models.UserInstitutionModel
      .find()
      .select({ password: 0 })
      .populate('institution')
      .sort({ createdAt: -1 })
    return userInstitutions
  }

  async getUserInstitutionsForRoot(institutionId?: string) {
    const filter = institutionId ? { institution: { _id: institutionId } } : {}
    const userInstitutions = await this.orm.models.UserInstitutionModel
      .find(filter)
      .select({ password: 0 })
      .populate('institution')
      .sort({ createdAt: -1 })
    return userInstitutions
  }

  async getActiveUserInstitution(userId: string) {
    const user = await this.orm.models.UserInstitutionModel.findById(userId)
    if (!user) throw new Error('Usuario no encontrado')
    if (user.status !== 'active') throw new Error('Usuario inactivo')
    return user
  }

  async getActiveUserInstitutionByEmail(email: string) {
    return await this.orm.models.UserInstitutionModel
      .findOne({ email, status: 'active' })
      .select('_id name email')
  }

  async updatePassword(_id: string, passwordHash: string): Promise<void> {
    await this.orm.models.UserInstitutionModel.updateOne({ _id }, { password: passwordHash })
  }
}
