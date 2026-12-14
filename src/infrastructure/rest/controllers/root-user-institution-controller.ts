import {
  createUserInstitutionSchema,
  CreateUserInstitutionSchema,
  RootUpdateUserInstitutionSchema,
  rootUpdateUserInstitutionSchema,
  userInstitutionStatusSchema,
  UserInstitutionStatusSchema
} from '@/infrastructure/schemas/user-institution-schema'
import { UserInstitutionService } from '@/core/services/user-institution-service'
import { Context } from 'hono'
import { Service } from 'typedi'

@Service()
export class RootUserInstitutionController {
  constructor(private userInstitutionService: UserInstitutionService) { }

  getUsers = async (c: Context) => {
    const institutionId = c.req.query('institutionId')
    return c.json(
      await this.userInstitutionService.getUserInstitutionsForRoot(institutionId || undefined)
    )
  }

  createUser = async (c: Context) => {
    const body = await c.req.json()
    const payload = createUserInstitutionSchema.parse(body) as CreateUserInstitutionSchema
    return c.json(
      await this.userInstitutionService.createUserInstitution(payload)
    )
  }

  updateUser = async (c: Context) => {
    const { id } = c.req.param()
    const body = await c.req.json()
    const payload = rootUpdateUserInstitutionSchema.parse({ ...body, _id: id }) as RootUpdateUserInstitutionSchema
    return c.json(
      await this.userInstitutionService.updateUserInstitutionForRoot(payload)
    )
  }

  updateUserStatus = async (c: Context) => {
    const { id } = c.req.param()
    const body = await c.req.json()
    const payload = userInstitutionStatusSchema.parse(body) as UserInstitutionStatusSchema
    return c.json(
      await this.userInstitutionService.updateUserInstitutionStatus(id, payload.status)
    )
  }

  deleteUser = async (c: Context) => {
    const { id } = c.req.param()
    return c.json(
      await this.userInstitutionService.deleteUserInstitutionForRoot(id)
    )
  }
}
