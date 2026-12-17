import { randomBytes } from 'crypto'
import { Inject, Service } from 'typedi'
import { ORM } from '@/infrastructure/database'
import { PasswordResetToken, UserType } from '../interfaces/dtos/password-reset-token'
import { ResendEmailAdapter } from '@/infrastructure/adapters/email'
import { LuminaWelcomeResetEmail } from '@/infrastructure/adapters/email/templates/welcome-reset'
import { environments } from '@/utils/constanst'
import { UserInstitutionService } from './user-institution-service'
import { TeacherService } from './teacher-service'
import { ResponsableService } from './responsable-service'

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000

type ResetUser = { id: string; name: string; email: string }

@Service()
export class PasswordResetService {
  @Inject(() => ORM)
  private readonly orm!: ORM

  @Inject(() => ResendEmailAdapter)
  private readonly emailService!: ResendEmailAdapter

  @Inject(() => UserInstitutionService)
  private readonly userInstitutionService!: Pick<UserInstitutionService, 'getActiveUserInstitutionByEmail' | 'updatePassword'>

  @Inject(() => TeacherService)
  private readonly teacherService!: Pick<TeacherService, 'getActiveTeacherByEmail' | 'updatePassword'>

  @Inject(() => ResponsableService)
  private readonly responsableRepository!: Pick<ResponsableService, 'getActiveResponsableByEmail' | 'updatePassword'>

  async createResetToken(userId: string, type: UserType): Promise<string> {
    const token = randomBytes(32).toString('hex')

    await this.orm.models.PasswordResetTokenModel.create({
      userId,
      type,
      token,
      expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
    })

    return token
  }

  private readonly userResolvers: Record<UserType, (email: string) => Promise<ResetUser | null>> = {
    institution_user: async (email) => {
      const user = await this.userInstitutionService.getActiveUserInstitutionByEmail(email)
      return user ? { id: user._id.toString(), name: user.name, email: user.email } : null
    },
    teacher: async (email) => {
      const teacher = await this.teacherService.getActiveTeacherByEmail(email)
      return teacher?._id ? { id: teacher._id.toString(), name: teacher.name, email: teacher.email } : null
    },
    responsable: async (email) => {
      const responsable = await this.responsableRepository.getActiveResponsableByEmail(email)
      return responsable?.email
        ? { id: responsable._id.toString(), name: responsable.fullName, email: responsable.email }
        : null
    },
  }

  private async findUserByEmailAndType(email: string, type: UserType): Promise<ResetUser | null> {
    const resolver = this.userResolvers[type]
    return resolver ? resolver(email) : null
  }

  async requestPasswordReset(email: string, type: UserType): Promise<void> {
    const normalizedEmail = email.trim()
    const user = await this.findUserByEmailAndType(normalizedEmail, type)

    // Always return silently to avoid leaking whether the email exists.
    if (!user) return

    // Invalidate previous unused tokens for this user/type.
    await this.orm.models.PasswordResetTokenModel.updateMany(
      { userId: user.id, type, used: false },
      { used: true }
    )

    const token = await this.createResetToken(user.id, type)
    const resetUrl = `${environments.FRONTEND_URL}/reset-password?token=${token}`

    await this.emailService.sendEmail(
      {
        to: user.email,
        subject: 'Recupera tu contraseña — Lúmina',
      },
      LuminaWelcomeResetEmail({
        name: user.name,
        email: user.email,
        resetUrl,
        previewText: 'Recupera tu contraseña de Lúmina',
        heading: `Hola, ${user.name}`,
        intro: 'Recibimos una solicitud para restablecer la contraseña de tu cuenta en Lúmina. Usa el siguiente botón para crear una nueva contraseña.',
        buttonText: 'Restablecer contraseña',
      })
    )
  }

  async verifyResetToken(
    token: string
  ): Promise<
    | { valid: true; type: UserType }
    | { valid: false; reason: 'not_found' | 'used' | 'expired'; message: string; type?: UserType }
  > {
    const resetToken = await this.orm.models.PasswordResetTokenModel.findOne({ token })
    if (!resetToken) {
      return { valid: false, reason: 'not_found', message: 'El enlace de restablecimiento no es válido o no existe.' }
    }
    if (resetToken.used) {
      return {
        valid: false,
        reason: 'used',
        type: resetToken.type,
        message: 'Este enlace de restablecimiento ya fue utilizado anteriormente.',
      }
    }
    if (resetToken.expiresAt.getTime() < Date.now()) {
      return {
        valid: false,
        reason: 'expired',
        type: resetToken.type,
        message: 'Este enlace de restablecimiento ha expirado.',
      }
    }

    return { valid: true, type: resetToken.type }
  }

  private async getResetTokenByToken(token: string): Promise<PasswordResetToken> {
    const resetToken = await this.orm.models.PasswordResetTokenModel.findOne({ token })
    if (!resetToken) throw new Error('Token no encontrado')
    if (resetToken.used) throw new Error('Token ya fue utilizado')
    if (resetToken.expiresAt.getTime() < Date.now()) throw new Error('Token expirado')

    return resetToken
  }

  private readonly passwordUpdaters: Record<UserType, (userId: string, passwordHash: string) => Promise<void>> = {
    institution_user: (userId, passwordHash) => this.userInstitutionService.updatePassword(userId, passwordHash),
    teacher: (userId, passwordHash) => this.teacherService.updatePassword(userId, passwordHash),
    responsable: (userId, passwordHash) => this.responsableRepository.updatePassword(userId, passwordHash),
  }

  async setPassword(token: string, passwordHash: string) {
    const resetToken = await this.getResetTokenByToken(token)
    const { userId, type } = resetToken

    await this.passwordUpdaters[type](userId, passwordHash)
    await this.orm.models.PasswordResetTokenModel.updateOne({ token }, { used: true, passwordSetAt: new Date() })

    return resetToken
  }
}
