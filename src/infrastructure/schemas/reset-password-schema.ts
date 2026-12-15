import { z } from 'zod'

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(6).max(128),
  recaptchaToken: z.string().min(1, 'Debes completar el reCAPTCHA'),
})

export type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>
