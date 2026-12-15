import { PasswordResetToken } from '@/core/interfaces/dtos/password-reset-token'
import { model, Schema } from 'mongoose'

const passwordResetTokenSchema = new Schema<PasswordResetToken>(
  {
    userId: { type: String, required: true },
    type: { type: String, enum: ['teacher', 'institution_user', 'responsable'], required: true },
    token: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    used: { type: Boolean, default: false },
    passwordSetAt: { type: Date },
  },
  {
    versionKey: false,
    timestamps: true,
  }
)

export const PasswordResetTokenModel = model('PasswordResetToken', passwordResetTokenSchema)
