import { Inject, Service } from 'typedi';
import { IClassScheduleService } from '@/core/interfaces/service/class-schedule-service';
import { AsignatureByDayInputSchema, ClassScheduleInputSchema, TimeTableSlotInputSchema } from '@/core/interfaces/input/class-schedule';
import { AsignatureByDay, ClassSchedule, DayOfWeek, TimeTableSlot } from '@/core/interfaces/dtos';
import { InstitutionService } from './institution-service';
import { CourseService } from './course-service';
import { ORM } from '@/infrastructure/database';
import { AsignatureService } from './asignature-service';

@Service()
export class ClassScheduleService implements IClassScheduleService {
  @Inject(() => InstitutionService)
  private readonly institutionService!: InstitutionService

  @Inject(() => CourseService)
  private readonly courseService!: CourseService

  @Inject(() => AsignatureService)
  private readonly asignatureService!: AsignatureService

  @Inject(() => ORM)
  private readonly orm!: ORM

  private async mapDayOfWeek(payload: AsignatureByDayInputSchema[]): Promise<AsignatureByDay[]> {
    return await Promise.all(
      payload.map(
        async (slot) => {
          const asignature = await this.asignatureService.getAsignatureById(slot.asignatureId)
          return {
            asignature,
            dayOfWeek: slot.day,
          }
        }
      )
    )
  }

  private async mapAssignatureScheduleTimeSlot(payload: TimeTableSlotInputSchema[]): Promise<TimeTableSlot[]> {
    return await Promise.all(
      payload.map(
        async (slot) => ({
          isBreak: slot.isBreak,
          startTime: slot.from,
          endTime: slot.to,
          asignatures: await this.mapDayOfWeek(slot.asignatures)
        })
      )
    )
  }

  private async verifyIsExistClassScheduleByDayAndYear(courseId: string, dayOfWeek: DayOfWeek, year: number) {
    const existingData = await this.orm.models.ClassScheduleModel.findOne({
      dayOfWeek,
      year,
      course: {
        _id: courseId
      }
    })

    if (existingData !== null) throw new Error('Ya existe un horario para este día y asignatura.')
  }

  async createClassSchedule(payloadInput: ClassScheduleInputSchema, institutionId: string): Promise<ClassSchedule> {
    const { courseId, timeSlots, ...restPayload } = payloadInput
    // await this.verifyIsExistClassScheduleByDayAndYear(
    //   courseId,
    //   restPayload.dayOfWeek,
    //   restPayload.year
    // )
    const institution = await this.institutionService.getActiveInstitution(institutionId)
    const course = await this.courseService.getActiveCourse(courseId)
    const timeSlotsMapped = await this.mapAssignatureScheduleTimeSlot(timeSlots)

    return await this.orm.models.ClassScheduleModel.create({
      ...restPayload,
      timeSlots: timeSlotsMapped,
      institution,
      course
    })
  }

  async getClassScheduleByCourseAndYear(courseId: string, year: number, institutionId: string): Promise<ClassSchedule[]> {
    const institution = await this.institutionService.getActiveInstitution(institutionId)
    const course = await this.courseService.getActiveCourse(courseId)
    return await this.orm.models.ClassScheduleModel
      .find({ institution, course, year })
      .select({ institution: 0, course: 0, year: 0, })
      .populate('timeSlots.asignature', '_id name description')
  }
}