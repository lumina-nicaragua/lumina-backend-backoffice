import { UserInstitutionController } from '@/infrastructure/rest/controllers/user-institution-controller'
import { jwtUserRoot } from '@/infrastructure/rest/middlewares'
import { Hono } from 'hono'
import Container from 'typedi'

export const userInstitutionRoute = new Hono()
const controller = Container.get(UserInstitutionController)

userInstitutionRoute.use('/*', jwtUserRoot)

userInstitutionRoute.post('/', controller.createUserInstitution)
userInstitutionRoute.get('/', controller.getAllUserInstitutions)
userInstitutionRoute.put('/', controller.updateUserInstitution)
userInstitutionRoute.get('/:id', controller.getUserInstitutionById)