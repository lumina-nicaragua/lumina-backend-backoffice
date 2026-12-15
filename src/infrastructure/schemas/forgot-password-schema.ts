import { z } from 'zod'

export const forgotPasswordSchema = z.object({
  email: z.email(),
  role: z.enum(['institution_user', 'teacher', 'responsable']),
  recaptchaToken: z.string().min(1, 'Debes completar el reCAPTCHA'),
})

export type ForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>
