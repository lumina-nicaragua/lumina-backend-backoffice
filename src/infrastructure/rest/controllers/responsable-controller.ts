import {
  ResponsablePersonSchema,
  ResponsablePersonUpdate,
  responsableSchema,
  responsableSchemaUpdate
} from '@/infrastructure/schemas/responsable-schema'
import { Context } from 'hono'
import { ResponsableService } from '@/core/services/responsable-service'
import { Inject, Service } from 'typedi'

@Service()
export class ResponsableController {
  @Inject(() => ResponsableService)
  private responsableRepository!: ResponsableService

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
}