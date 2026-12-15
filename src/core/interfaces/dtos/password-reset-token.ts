export type UserType = 'teacher' | 'institution_user' | 'responsable'

export interface PasswordResetToken {
  userId: string
  type: UserType
  token: string
  expiresAt: Date
  used: boolean
  passwordSetAt: Date
}