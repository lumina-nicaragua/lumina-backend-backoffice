import { StudentController } from '@/infrastructure/rest/controllers/student-controller'
import { jwtUserInstitution, jwtUserResponsable, jwtUserTeacher } from '@/infrastructure/rest/middlewares'
import { Hono } from 'hono'
import Container from 'typedi'

export const studentRoute = new Hono()
const controller = Container.get(StudentController)

studentRoute.get('by-course/:courseId', jwtUserTeacher, controller.getAllByCourseId)
studentRoute.get('by-responsable', jwtUserResponsable, controller.getByResponsable)



studentRoute.use('/*', jwtUserInstitution)

studentRoute.get('/', controller.getAll)
studentRoute.post('/', controller.create)
studentRoute.put('/:id', controller.update)
studentRoute.delete('/:id', controller.delete)
studentRoute.get('/:id', controller.getById)
studentRoute.get('/course/:courseId', controller.getAllByCourseId)
studentRoute.post('/course/assign', controller.assignToCourse)

