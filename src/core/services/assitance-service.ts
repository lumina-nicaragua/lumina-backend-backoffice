import { AssitanceSchema } from '@/infrastructure/schemas/assitance-schema'
import { IAssistanceService } from '@/core/interfaces/service/assitance-service'
import { Inject, Service } from 'typedi'
import { ORM } from '@/infrastructure/database'
import { TeacherService } from './teacher-service'
import { CourseService } from './course-service'
import { StudentService } from './student-service'

@Service()
export class AssitanceRepository implements IAssistanceService {
  @Inject(() => ORM)
  private readonly ORM!: ORM

  @Inject(() => TeacherService)
  private readonly teacherService!: TeacherService

  @Inject(() => CourseService)
  private readonly courseService!: CourseService

  @Inject(() => StudentService)
  private readonly studentService!: StudentService

  async createAssistance(assitance: AssitanceSchema, teacherId: string, institutionId: string) {
    const {
      courseId,
      date,
      observation,
      studentsPresentsId,
      studentsAbsentId
    } = assitance

    const course = await this.courseService.getActiveCourse(courseId)
    const teacher = await this.teacherService.getTeacherById(teacherId, institutionId)

    return await this.ORM.models.AssistanceModel.create({
      course,
      teacher,
      date: new Date(date),
      observation,
      studentsPresentsId,
      studentsAbsentId,
    })
  }

  async getAssistanceByCourseAndDate(courseId: string, date: string, institutionId: string) {
    const course = await this.courseService.getActiveCourse(courseId)

    const assistance = await this.ORM.models.AssistanceModel.findOne({
      course,
      date: new Date(date)
    })

    if (!assistance) return null

    const studentsPresents = await this.studentService.getStudentsByIds(assistance!.studentsPresentsId, institutionId)
    const studentsAbsent = await this.studentService.getStudentsByIds(assistance!.studentsAbsentId, institutionId)

    return {
      ...assistance,
      studentsPresents,
      studentsAbsent
    }
  }
}