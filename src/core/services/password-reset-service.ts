import { randomBytes } from 'crypto'
import { Inject, Service } from 'typedi'
import { ORM } from '@/infrastructure/database'
import { PasswordResetToken, UserType } from '../interfaces/dtos/password-reset-token'

@Service()
export class PasswordResetService {
  @Inject(() => ORM)
  private readonly orm!: ORM

  async createResetToken(userId: string, type: UserType): Promise<string> {
    const token = randomBytes(32).toString('hex')

    await this.orm.models.PasswordResetTokenModel.create({
      userId,
      type,
      token,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    })

    return token
  }

  private async getResetTokenByToken(token: string): Promise<PasswordResetToken> {
    const resetToken = await this.orm.models.PasswordResetTokenModel.findOne({ token })
    if (!resetToken) throw new Error('Token no encontrado')
    if (resetToken.used) throw new Error('Token ya fue utilizado')
    if (resetToken.expiresAt.getTime() < Date.now()) throw new Error('Token expirado')

    return resetToken
  }

  async setPassword(token: string, passwordHash: string) {
    const resetToken = await this.getResetTokenByToken(token)
    const { userId, type } = resetToken

    switch (type) {
      case 'teacher': {
        await this.orm.models.TeacherAuthModel.updateOne(
          { teacher: { _id: userId } },
          { password: passwordHash }
        )
        break
      }

      case 'institution_user': {
        await this.orm.models.UserInstitutionModel.updateOne(
          { _id: userId },
          { password: passwordHash }
        )
        break
      }

      case 'responsable': {
        await this.orm.models.ResponsableModel.updateOne({ _id: userId }, { password: passwordHash })
        break
      }
    }

    await this.orm.models.PasswordResetTokenModel.updateOne({ token }, { used: true, passwordSetAt: new Date() })

    return resetToken
  }
}
