import { assistanceSchema, AssitanceSchema } from '@/infrastructure/schemas/assitance-schema'
import { AssitanceService } from '@/core/services/assitance-service'
import { Context } from 'hono'
import { Inject, Service } from 'typedi'

@Service()
export class AssistanceController {
  @Inject(() => AssitanceService)
  private readonly assistanceService!: AssitanceService

  createAssistance = async (c: Context) => {
    const body = await c.req.json()
    const payload = assistanceSchema.parse(body) as AssitanceSchema
    const user = c.get('jwtPayload')

    return c.json(
      await this.assistanceService.createAssistance(payload, user._id, user.institution)
    )
  }

  getByCourseId = async (c: Context) => {
    const { courseId, date } = c.req.param()
    const user = c.get('jwtPayload')

    return c.json(
      await this.assistanceService.getAssistanceByCourseAndDate(courseId, date!, user.institution)
    )
  }
}
