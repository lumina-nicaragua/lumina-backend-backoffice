import { Context } from 'hono'
import { TaskService } from '@/core/services/task-service'
import {
  ITaskSchema,
  TaskGetByAsignatureSchema
} from '@/infrastructure/schemas/task-schema'
import { Inject, Service } from 'typedi'

@Service()
export class TaskController {
  @Inject(() => TaskService)
  private taskService!: TaskService

  create = async (c: Context) => {
    const body = await c.req.json()
    const parsedBody = ITaskSchema.parse(body)
    const user = c.get('jwtPayload')

    return c.json(
      await this.taskService.createTask(parsedBody, user.institution, user._id)
    )
  }

  getTasksByAsignature = async (c: Context) => {
    const params = await c.req.param()
    const parsedParams = TaskGetByAsignatureSchema.parse(params)
    return c.json(
      await this.taskService.getTasksByAsignature(parsedParams.asignatureId, parsedParams.courseId)
    )
  }
}