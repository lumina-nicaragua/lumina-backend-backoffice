import {
  RootTeacherSchema,
  RootTeacherStatusSchema,
  RootUpdateTeacherSchema,
  rootTeacherSchema,
  rootTeacherStatusSchema,
  rootUpdateTeacherSchema
} from '@/infrastructure/schemas/teacher-schema'
import { TeacherService } from '@/core/services/teacher-service'
import { Context } from 'hono'
import { Service } from 'typedi'

@Service()
export class RootTeacherController {
  constructor(private teacherService: TeacherService) { }

  getTeachers = async (c: Context) => {
    const institutionId = c.req.query('institutionId')
    return c.json(
      await this.teacherService.getAllTeachersForRoot(institutionId || undefined)
    )
  }

  createTeacher = async (c: Context) => {
    const body = await c.req.json()
    const payload = rootTeacherSchema.parse(body) as RootTeacherSchema
    return c.json(
      await this.teacherService.createTeacherForRoot(payload)
    )
  }

  updateTeacher = async (c: Context) => {
    const { id } = c.req.param()
    const body = await c.req.json()
    const payload = rootUpdateTeacherSchema.parse(body) as RootUpdateTeacherSchema
    return c.json(
      await this.teacherService.updateTeacherForRoot(id, payload)
    )
  }

  updateTeacherStatus = async (c: Context) => {
    const { id } = c.req.param()
    const body = await c.req.json()
    const payload = rootTeacherStatusSchema.parse(body) as RootTeacherStatusSchema
    return c.json(
      await this.teacherService.updateTeacherStatusForRoot(id, payload.status)
    )
  }

  deleteTeacher = async (c: Context) => {
    const { id } = c.req.param()
    return c.json(
      await this.teacherService.deleteTeacherForRoot(id)
    )
  }
}
