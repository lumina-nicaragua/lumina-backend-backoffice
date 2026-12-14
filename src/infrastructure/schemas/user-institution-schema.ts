import { z } from 'zod'

export const institutionUserStatusSchema = z.enum(['active', 'inactive'])

export type InstitutionUserStatus = z.infer<typeof institutionUserStatusSchema>

export const createUserInstitutionSchema = z.object({
  institutionId: z.string(),
  name: z.string().min(3).max(128),
  email: z.email(),
  password: z.string().min(6).max(128),
  status: institutionUserStatusSchema.optional(),
})

export type CreateUserInstitutionSchema = z.infer<typeof createUserInstitutionSchema>

export const updateUserInstitutionSchema = createUserInstitutionSchema
  .omit({
    institutionId: true,
    status: true,
  })
  .extend({
    _id: z.string()
  })

export type UpdateUserInstitutionSchema = z.infer<typeof updateUserInstitutionSchema>

export const rootUpdateUserInstitutionSchema = z.object({
  _id: z.string(),
  institutionId: z.string().optional(),
  name: z.string().min(3).max(128).optional(),
  email: z.email().optional(),
  password: z.union([z.literal(''), z.string().min(6).max(128)]).optional(),
  status: institutionUserStatusSchema.optional(),
})

export type RootUpdateUserInstitutionSchema = z.infer<typeof rootUpdateUserInstitutionSchema>

export const userInstitutionStatusSchema = z.object({
  status: institutionUserStatusSchema,
})

export type UserInstitutionStatusSchema = z.infer<typeof userInstitutionStatusSchema>

export const deleteUserInstitutionSchema = z.object({
  _id: z.string()
})

export type DeleteUserInstitutionSchema = z.infer<typeof deleteUserInstitutionSchema>
