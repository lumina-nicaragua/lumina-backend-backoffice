import { AuthSchema, authSchema } from '@/infrastructure/schemas/auth-schema'
import { AuthRepository } from '@/core/services/auth-service'
import { Context } from 'hono'
import { Inject, Service } from 'typedi'
import { setCookie, deleteCookie } from 'hono/cookie'
import { resetPasswordSchema, ResetPasswordSchema } from '@/infrastructure/schemas/reset-password-schema'
import { createHash } from '@/utils/encrypt'
import { PasswordResetService } from '@/core/services/password-reset-service'
import { CookieOptions } from 'hono/utils/cookie'
import { RecaptchaAdapter } from '@/infrastructure/adapters/recaptcha'
import { forgotPasswordSchema, ForgotPasswordSchema } from '@/infrastructure/schemas/forgot-password-schema'

const COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  // secure: process.env.NODE_ENV === 'production',
  // sameSite: 'Lax' as const,
  path: '/',
  // domain: process.env.NODE_ENV === 'production' ? undefined : 'localhost',
  maxAge: 60 * 60 * 24 * 7, // 7 días
}

const types_token = {
  INSTITUTION: 'token_institution',
  ROOT: 'token_root',
  TEACHER: 'token_teacher',
  RESPONSIBLE: 'token_padre',
}

@Service()
export class AuthController {
  @Inject(() => AuthRepository)
  private authService!: AuthRepository

  @Inject(() => PasswordResetService)
  private passwordResetService!: PasswordResetService

  @Inject(() => RecaptchaAdapter)
  private recaptchaAdapter!: RecaptchaAdapter

  authUserInstitution = async (c: Context) => {
    const body = await c.req.json()
    const parsedBody = authSchema.parse(body) as AuthSchema
    const result = await this.authService.loginUserInstitution(parsedBody.email, parsedBody.password)

    setCookie(c, types_token.INSTITUTION, result.token, COOKIE_OPTIONS)

    const { token: _, ...safeResult } = result
    return c.json(safeResult)
  }

  authUserRoot = async (c: Context) => {
    const body = await c.req.json()
    const parsedBody = authSchema.parse(body) as AuthSchema
    const result = await this.authService.loginUserRoot(parsedBody.email, parsedBody.password)

    setCookie(c, types_token.ROOT, result.token, COOKIE_OPTIONS)

    const { token: _, ...safeResult } = result
    return c.json(safeResult)
  }

  authUserResponsable = async (c: Context) => {
    const body = await c.req.json()
    const parsedBody = authSchema.parse(body) as AuthSchema
    const result = await this.authService.loginUserResponsable(parsedBody.email, parsedBody.password)

    setCookie(c, types_token.RESPONSIBLE, result.token, COOKIE_OPTIONS)

    const { token: _, ...safeResult } = result
    return c.json(safeResult)
  }

  authTeacher = async (c: Context) => {
    const body = await c.req.json()
    const parsedBody = authSchema.parse(body) as AuthSchema
    const result = await this.authService.loginTeacher(parsedBody.email, parsedBody.password)

    setCookie(c, types_token.TEACHER, result.token, COOKIE_OPTIONS)

    const { token: _, ...safeResult } = result
    return c.json(safeResult)
  }

  verifyResetToken = async (c: Context) => {
    const token = c.req.query('token') ?? ''
    if (!token.trim()) {
      return c.json({
        valid: false,
        reason: 'not_found',
        message: 'El enlace no contiene un token de restablecimiento.',
      })
    }
    const result = await this.passwordResetService.verifyResetToken(token)
    return c.json(result)
  }

  resetPassword = async (c: Context) => {
    const body = await c.req.json()
    const parsedBody = resetPasswordSchema.parse(body) as ResetPasswordSchema
    await this.recaptchaAdapter.verify(parsedBody.recaptchaToken)
    const resetToken = await this.passwordResetService.setPassword(parsedBody.token, createHash(parsedBody.password))
    return c.json({ message: 'Contraseña establecida correctamente', type: resetToken.type })
  }

  forgotPassword = async (c: Context) => {
    const body = await c.req.json()
    const parsedBody = forgotPasswordSchema.parse(body) as ForgotPasswordSchema
    await this.recaptchaAdapter.verify(parsedBody.recaptchaToken)
    await this.authService.requestPasswordReset(parsedBody.email, parsedBody.role)
    return c.json({ message: 'Si el correo existe, recibirás un enlace para restablecer tu contraseña.' })
  }

  logout = async (c: Context) => {
    for (const token of Object.values(types_token)) {
      deleteCookie(c, token, { path: '/' })
    }

    return c.json({ message: 'Sesión cerrada correctamente' })
  }

  me = async (c: Context) => c.json({ user: c.get('jwtPayload') })
}