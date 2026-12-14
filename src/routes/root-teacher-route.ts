import { RootTeacherController } from '@/infrastructure/rest/controllers/root-teacher-controller'
import { jwtUserRoot } from '@/infrastructure/rest/middlewares'
import { Hono } from 'hono'
import Container from 'typedi'

export const rootTeacherRoute = new Hono()
const controller = Container.get(RootTeacherController)

rootTeacherRoute.use('/*', jwtUserRoot)

rootTeacherRoute.get('/', controller.getTeachers)
rootTeacherRoute.post('/', controller.createTeacher)
rootTeacherRoute.put('/:id', controller.updateTeacher)
rootTeacherRoute.patch('/:id/status', controller.updateTeacherStatus)
rootTeacherRoute.delete('/:id', controller.deleteTeacher)
