import {
  ResponsablePersonSchema,
  ResponsablePersonUpdate,
  responsableSchema,
  responsableSchemaUpdate
} from '@/infrastructure/schemas/responsable-schema'
import { Context } from 'hono'
import { ResponsableService } from '@/core/services/responsable-service'
import { Inject, Service } from 'typedi'
import { StudentService } from '@/core/services/student-service'
import { CalendarEventsRepository } from '@/core/services/calendar-events-service'
import { ClassScheduleService } from '@/core/services/class-schedule-service'
import { TaskScheduleService } from '@/core/services/task-schedule-service'
@Service()
export class ResponsableController {
  @Inject(() => ResponsableService)
  private responsableRepository!: ResponsableService

  @Inject(() => StudentService)
  private studentService!: StudentService

  @Inject(() => CalendarEventsRepository)
  private calendarEventsService!: CalendarEventsRepository

  @Inject(() => ClassScheduleService)
  private classScheduleService!: ClassScheduleService

  @Inject(() => TaskScheduleService)
  private taskScheduleService!: TaskScheduleService

  create = async (c: Context) => {
    const body = await c.req.json()
    const parsedBody = responsableSchema.parse(body) as ResponsablePersonSchema
    const user = c.get('jwtPayload')
    return c.json(
      await this.responsableRepository.createResponsable(parsedBody, user.institution)
    )
  }

  update = async (c: Context) => {
    const body = await c.req.json()
    const parsedBody = responsableSchemaUpdate.parse(body) as ResponsablePersonUpdate
    return c.json(
      await this.responsableRepository.updateResponsable(parsedBody)
    )
  }

  getAll = async (c: Context) => {
    const user = c.get('jwtPayload')

    return c.json(
      await this.responsableRepository.getAllResponsables(user.institution)
    )
  }

  search = async (c: Context) => {
    const { q } = await c.req.query()
    const user = c.get('jwtPayload')
    if (!q) throw new Error('Query is required')
    return c.json(
      await this.responsableRepository.searchResponsable(q, user.institution)
    )
  }

  getById = async (c: Context) => {
    const { id } = await c.req.param() as { id: string }
    return c.json(
      await this.responsableRepository.getResponsableById(id)
    )
  }

  sendManualWelcomeMail = async (c: Context) => {
    const { responsableId } = await c.req.json()
    const user = c.get('jwtPayload')
    await this.responsableRepository.sendManualWelcomeMail(responsableId, user.institution)
    return c.json({ message: 'Correo de bienvenida enviado correctamente' })
  }

  getMyStudents = async (c: Context) => {
    const user = c.get('jwtPayload')
    return c.json(await this.studentService.getStudensByResponsable(user._id))
  }

  getMyCalendarEvents = async (c: Context) => {
    const user = c.get('jwtPayload')
    const { startDate, endDate, studentId } = c.req.query()
    if (!startDate || !endDate) throw new Error('startDate y endDate son requeridos')

    const students = await this.studentService.getStudensByResponsable(user._id)
    const target = studentId ? students.find((s: any) => s._id?.toString() === studentId) : students[0]
    if (!target?._id) return c.json([])

    const matricule: any = await this.studentService.getActiveMatriculeForStudent(target._id.toString(), user._id)
    if (!matricule) return c.json([])

    const institutionId = matricule.institution?._id?.toString?.() ?? matricule.institution?.toString?.()
    const courseId = matricule.course?._id?.toString?.()
    const events = await this.calendarEventsService.getCalendarEvents(institutionId, startDate, endDate)

    // Global events (no course) + events for the student's course
    return c.json(events.filter((ev: any) => !ev.course || ev.course?._id?.toString?.() === courseId))
  }

  getMyClassSchedule = async (c: Context) => {
    const user = c.get('jwtPayload')
    const { studentId, year } = c.req.query()
    const students = await this.studentService.getStudensByResponsable(user._id)
    const target = studentId ? students.find((s: any) => s._id?.toString() === studentId) : students[0]
    if (!target?._id) return c.json(null)

    const matricule: any = await this.studentService.getActiveMatriculeForStudent(target._id.toString(), user._id)
    if (!matricule) return c.json(null)

    const institutionId = matricule.institution?._id?.toString?.() ?? matricule.institution?.toString?.()
    const courseId = matricule.course?._id?.toString?.()
    const targetYear = year ? Number(year) : new Date().getFullYear()
    return c.json(await this.classScheduleService.getClassScheduleByCourseAndYear(courseId, targetYear, institutionId))
  }

  getMyTaskSchedules = async (c: Context) => {
    const user = c.get('jwtPayload')
    const { studentId, month, year } = c.req.query()
    if (!month || !year) throw new Error('month y year son requeridos')

    const students = await this.studentService.getStudensByResponsable(user._id)
    const target = studentId ? students.find((s: any) => s._id?.toString() === studentId) : students[0]
    if (!target?._id) return c.json([])

    const matricule: any = await this.studentService.getActiveMatriculeForStudent(target._id.toString(), user._id)
    if (!matricule) return c.json([])

    const institutionId = matricule.institution?._id?.toString?.() ?? matricule.institution?.toString?.()
    const courseId = matricule.course?._id?.toString?.()

    return c.json(
      await this.taskScheduleService.getTaskScheduleByMonthAndYear(
        { month: String(month), year: String(year), courseId, aproved: 'true' } as any,
        institutionId
      )
    )
  }
}