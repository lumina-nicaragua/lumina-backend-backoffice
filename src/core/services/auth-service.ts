import { UserRoles } from '@/core/interfaces/dtos/user'
import { environments } from '@/utils/constanst'
import { createHash } from '@/utils/encrypt'
import { sign } from 'hono/jwt'
import { IAuthRepository } from '@/core/interfaces/service/auth-service'
import { Inject, Service } from 'typedi'
import { ORM } from '@/infrastructure/database'
import { InstitutionService } from './institution-service'
import { TeacherService } from './teacher-service'
import { PasswordResetService } from './password-reset-service'
import { UserType } from '@/core/interfaces/dtos/password-reset-token'

@Service()
export class AuthRepository implements IAuthRepository {
  @Inject(() => ORM)
  private readonly orm!: ORM

  @Inject(() => InstitutionService)
  private institutionService!: InstitutionService

  @Inject(() => TeacherService)
  private teacherService!: TeacherService

  @Inject(() => PasswordResetService)
  private passwordResetService!: PasswordResetService

  async loginUserRoot(email: string, password: string) {
    const user = await this.orm.models.UserRootModel
      .findOneAndUpdate({ email, password: createHash(password) }, { lastLogin: new Date() }, { new: true })
      .select({
        password: 0,
        createdAt: 0,
        updatedAt: 0,
      })

    if (!user) throw new Error('Usuario no encontrado')
    if (user.status !== 'active') throw new Error('Usuario inactivo')

    const token = await sign({ ...user.toJSON(), role: UserRoles.ADMIN }, environments.JWT_SECRET_ADMIN)
    return { user, token }
  }

  async loginUserResponsable(email: string, password: string) {
    const user = await this.orm.models.ResponsableModel
      .findOne({ email, password: createHash(password) })
      .select({
        password: 0,
        createdAt: 0,
        updatedAt: 0,
      })

    if (!user) throw new Error('Usuario no encontrado')

    const token = await sign(
      {
        ...user.toJSON(),
        role: UserRoles.RESPONSABLE
      },
      environments.JWT_SECRET_USER_RESPONSABLE
    )
    return { user, token }
  }

  async loginUserInstitution(email: string, password: string) {
    const user = await this.orm.models.UserInstitutionModel
      .findOneAndUpdate({ email, password: createHash(password) }, { lastLogin: new Date() }, { new: true })
      .select({
        password: 0,
        createdAt: 0,
        updatedAt: 0,
      })

    if (!user) throw new Error('Usuario no encontrado')
    if (user.status !== 'active') throw new Error('Usuario inactivo')

    const institution = await this.institutionService.getActiveInstitution(user.institution._id!)

    const token = await sign(
      {
        ...user.toJSON(),
        role: UserRoles.INSTITUTION
      },
      environments.JWT_SECRET_USER_INSTITUTION
    )

    return { user, token, institution }
  }

  async loginTeacher(email: string, password: string) {
    const teacher = await this.teacherService.getTeacherMinimalByEmail(email)
    const institution = await this.institutionService.getActiveInstitution(teacher.institution._id!)

    const user = await this.orm.models.TeacherAuthModel
      .findOneAndUpdate({ teacher, password: createHash(password) }, { lastLogin: new Date() }, { new: true })
      .select({
        password: 0,
        createdAt: 0,
        updatedAt: 0,
      })

    if (!user) throw new Error('Profesor del usuario no encontrado')

    const token = await sign(
      {
        ...teacher.toJSON(),
        role: UserRoles.TEACHER
      },
      environments.JWT_SECRET_USER_TEACHER
    )

    return { teacher, token, institution }
  }

  async requestPasswordReset(email: string, role: UserType) {
    await this.passwordResetService.requestPasswordReset(email, role)
  }
}