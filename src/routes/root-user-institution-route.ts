import { RootUserInstitutionController } from '@/infrastructure/rest/controllers/root-user-institution-controller'
import { jwtUserRoot } from '@/infrastructure/rest/middlewares'
import { Hono } from 'hono'
import Container from 'typedi'

export const rootUserInstitutionRoute = new Hono()
const controller = Container.get(RootUserInstitutionController)

rootUserInstitutionRoute.use('/*', jwtUserRoot)

rootUserInstitutionRoute.get('/', controller.getUsers)
rootUserInstitutionRoute.post('/', controller.createUser)
rootUserInstitutionRoute.put('/:id', controller.updateUser)
rootUserInstitutionRoute.patch('/:id/status', controller.updateUserStatus)
rootUserInstitutionRoute.delete('/:id', controller.deleteUser)
