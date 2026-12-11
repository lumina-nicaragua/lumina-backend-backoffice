import { AssitanceSchema } from '@/infrastructure/schemas/assitance-schema'
import { IAssistanceService } from '@/core/interfaces/service/assitance-service'
import { Inject, Service } from 'typedi'
import { ORM } from '@/infrastructure/database'
import { TeacherService } from './teacher-service'
import { CourseService } from './course-service'
import { StudentService } from './student-service'
import { CourseAssistance } from '../interfaces/output/course-assistance'
import { DateFormatterAdapter } from '@/infrastructure/adapters/date-formats'

@Service()
export class AssitanceService implements IAssistanceService {
  @Inject(() => ORM)
  private readonly ORM!: ORM

  @Inject(() => TeacherService)
  private readonly teacherService!: TeacherService

  @Inject(() => CourseService)
  private readonly courseService!: CourseService

  @Inject(() => StudentService)
  private readonly studentService!: StudentService

  @Inject(() => DateFormatterAdapter)
  private readonly dateFormatterAdapter!: DateFormatterAdapter

  async createAssistance(assitance: AssitanceSchema, teacherId: string, institutionId: string) {
    const {
      courseId,
      date,
      studentsPresentsId,
      studentsAbsentId
    } = assitance

    // verificamos que la fecha sea diferente a la de hoy
    if (this.dateFormatterAdapter.formatToISOString(date) !== this.dateFormatterAdapter.formatToISOString(new Date())) {
      throw new Error('La fecha de asistencia debe ser la fecha actual.')
    }

    const course = await this.courseService.getActiveCourse(courseId)
    const teacher = await this.teacherService.getTeacherById(teacherId, institutionId)

    const now = this.dateFormatterAdapter.getCurrentDateUTC()
    const assistanceDate = new Date(date)
    assistanceDate.setUTCHours(
      now.getUTCHours(),
      now.getUTCMinutes(),
      now.getUTCSeconds(),
      now.getUTCMilliseconds()
    )

    return await this.ORM.models.AssistanceModel.create({
      course,
      teacher,
      date: assistanceDate,
      studentsPresentsId,
      studentsAbsentId,
    })
  }

  async getAssistanceByCourseAndDate(courseId: string, date: string, institutionId: string) {
    const course = await this.courseService.getActiveCourse(courseId)

    const assistances = await this.ORM.models.AssistanceModel
      .find({
        course,
        date: {
          $gte: this.dateFormatterAdapter.toGteAndLteDate(date).gte,
          $lt: this.dateFormatterAdapter.toGteAndLteDate(date).lte,
        }
      })
      .populate({
        path: 'teacher',
        select: {
          _id: 1,
          name: 1,
        }
      })
      .sort({ date: -1 })

    if (!assistances) return []

    const response: CourseAssistance[] = []

    for (const assistance of assistances) {
      const studentsPresents = await this.studentService.getMinimalStudentsByIds(assistance!.studentsPresentsId, institutionId)
      const studentsAbsent = await this.studentService.getMinimalStudentsByIds(assistance!.studentsAbsentId, institutionId)

      response.push({
        _id: assistance!._id.toString(),
        teacher: assistance!.teacher,
        date: assistance!.date,
        studentsPresents,
        studentsAbsent
      })
    }

    return response
  }
}