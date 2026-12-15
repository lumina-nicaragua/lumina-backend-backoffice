import { randomBytes } from 'crypto'
import { Inject, Service } from 'typedi'
import { ORM } from '@/infrastructure/database'
import { PasswordResetTokenModel } from '@/infrastructure/database/models/password-reset-token-model'

export type ResetTokenType = 'teacher' | 'institution_user' | 'responsable'

@Service()
export class PasswordResetService {
  @Inject(() => ORM)
  private readonly orm!: ORM

  async createResetToken(userId: string, type: ResetTokenType) {
    const token = randomBytes(32).toString('hex')
    await this.orm.models.PasswordResetTokenModel.create({
      userId,
      type,
      token,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    })
    return token
  }

  async getResetTokenByToken(token: string) {
    const resetToken = await this.orm.models.PasswordResetTokenModel.findOne({ token })
    if (!resetToken) throw new Error('Token no encontrado')
    if (resetToken.used) throw new Error('Token ya fue utilizado')
    if (resetToken.expiresAt.getTime() < Date.now()) throw new Error('Token expirado')

    return resetToken
  }

  async setPassword(token: string, passwordHash: string) {
    const resetToken = await this.getResetTokenByToken(token)
    const { userId, type } = resetToken

    if (type === 'teacher') {
      await this.orm.models.TeacherAuthModel.updateOne({ teacher: userId } as any, { password: passwordHash })
    } else if (type === 'institution_user') {
      await this.orm.models.UserInstitutionModel.updateOne({ _id: userId } as any, { password: passwordHash })
    } else if (type === 'responsable') {
      await this.orm.models.ResponsableModel.updateOne({ _id: userId } as any, { password: passwordHash })
    }

    await this.orm.models.PasswordResetTokenModel.updateOne({ token }, { used: true, passwordSetAt: new Date() })

    return resetToken
  }
}
