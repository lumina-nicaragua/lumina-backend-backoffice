import { z } from 'zod'

export const institutionStatusSchema = z.enum(['active', 'inactive', 'pending'])

export type InstitutionStatus = z.infer<typeof institutionStatusSchema>

export const institutionSchema = z.object({
  name: z.string().min(3).max(128),
  logo: z.string().optional(),
  status: institutionStatusSchema.default('active'),
})

export type InstitutionSchema = z.infer<typeof institutionSchema>

export const updateInstitutionSchema = z.object({
  _id: z.string(),
  name: z.string().min(3).max(128).optional(),
  logo: z.string().optional(),
  status: institutionStatusSchema.optional(),
})

export type UpdateInstitutionSchema = z.infer<typeof updateInstitutionSchema>

export const updateInstitutionStatusSchema = z.object({
  _id: z.string(),
  status: institutionStatusSchema,
})

export type UpdateInstitutionStatusSchema = z.infer<typeof updateInstitutionStatusSchema>

export const deleteInstitutionSchema = z.object({
  _id: z.string()
})

export type DeleteInstitutionSchema = z.infer<typeof deleteInstitutionSchema>

export const assignUserToInstitutionSchema = z.object({
  userId: z.string(),
  institutionId: z.string()
})

export type AssignUserToInstitutionSchema = z.infer<typeof assignUserToInstitutionSchema>

export const removeUserFromInstitutionSchema = z.object({
  userId: z.string(),
  institutionId: z.string()
})

export type RemoveUserFromInstitutionSchema = z.infer<typeof removeUserFromInstitutionSchema>
