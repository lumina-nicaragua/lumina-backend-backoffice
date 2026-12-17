import { ResponsableController } from '@/infrastructure/rest/controllers/responsable-controller'
import { Hono } from 'hono'
import { jwtUserInstitution, jwtUserResponsableCookie } from '@/infrastructure/rest/middlewares'
import Container from 'typedi'

export const responsableRoute = new Hono()
const controller = Container.get(ResponsableController)

// Endpoints para el padre/responsable autenticado (cookie token_padre)
responsableRoute.get('/me/students', jwtUserResponsableCookie, controller.getMyStudents)
responsableRoute.get('/me/calendar-events', jwtUserResponsableCookie, controller.getMyCalendarEvents)
responsableRoute.get('/me/class-schedule', jwtUserResponsableCookie, controller.getMyClassSchedule)
responsableRoute.get('/me/task-schedules', jwtUserResponsableCookie, controller.getMyTaskSchedules)

// Endpoints de gestión (usuario institución)
responsableRoute.get('/', jwtUserInstitution, controller.getAll)
responsableRoute.get('/search', jwtUserInstitution, controller.search)
responsableRoute.get('/:id', jwtUserInstitution, controller.getById)
responsableRoute.post('/', jwtUserInstitution, controller.create)
responsableRoute.put('/', jwtUserInstitution, controller.update)
// responsableRoute.delete('/', jwtUserInstitution, controller.delete)

responsableRoute.post('/send-manual-welcome-mail', jwtUserInstitution, controller.sendManualWelcomeMail)