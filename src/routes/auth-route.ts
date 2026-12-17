import Container from 'typedi'
import { Hono } from 'hono'
import { AuthController } from '@/infrastructure/rest/controllers/auth-controller'
import { meAuthMiddleware } from '@/infrastructure/rest/middlewares'

const controller = Container.get(AuthController)
export const authRoute = new Hono()

authRoute.post('/root', controller.authUserRoot)
authRoute.post('/padre', controller.authUserResponsable)
authRoute.post('/institution', controller.authUserInstitution)
authRoute.post('/teacher', controller.authTeacher)
authRoute.post('/logout', controller.logout)
authRoute.get('/reset-password/verify', controller.verifyResetToken)
authRoute.post('/reset-password', controller.resetPassword)
authRoute.post('/forgot-password', controller.forgotPassword)
authRoute.get('/me', meAuthMiddleware, controller.me)

