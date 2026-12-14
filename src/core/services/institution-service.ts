import {
  AssignUserToInstitutionSchema,
  DeleteInstitutionSchema,
  InstitutionSchema,
  RemoveUserFromInstitutionSchema,
  UpdateInstitutionSchema,
  UpdateInstitutionStatusSchema
} from '@/infrastructure/schemas/institution-schema'
import { IInstitutionRepository } from '@/core/interfaces/service/institution-service'
import { Inject, Service } from 'typedi'
import { ORM } from '@/infrastructure/database'

@Service()
export class InstitutionService implements IInstitutionRepository {
  @Inject(() => ORM)
  private readonly orm!: ORM

  async getInstitutions() {
    const institutions = await this.orm.models.InstitutionModel.find().sort({ createdAt: -1 })
    return institutions
  }

  async getInstitutionById(id: string) {
    const institution = await this.orm.models.InstitutionModel.findById(id)
    return institution
  }

  async createInstitution(payload: InstitutionSchema) {
    const institution = await this.orm.models.InstitutionModel.create({
      name: payload.name,
      logo: payload.logo,
      status: payload.status
    })

    return institution
  }

  async updateInstitution(payload: UpdateInstitutionSchema) {
    const { _id, ...rest } = payload
    const institution = await this.orm.models.InstitutionModel.findByIdAndUpdate(_id, rest, { new: true })
    return institution
  }

  async updateInstitutionStatus(payload: UpdateInstitutionStatusSchema) {
    const { _id, status } = payload
    const institution = await this.orm.models.InstitutionModel.findByIdAndUpdate(_id, { status }, { new: true })
    if (!institution) throw new Error('Institución no encontrada')
    return institution
  }

  async deleteInstitution(payload: DeleteInstitutionSchema) {
    const { _id } = payload

    const [teachers, users] = await Promise.all([
      this.orm.models.TeacherModel.countDocuments({ institution: { _id } }),
      this.orm.models.UserInstitutionModel.countDocuments({ institution: { _id } })
    ])

    if (teachers > 0 || users > 0) {
      throw new Error('No se puede eliminar una institución con profesores o usuarios asignados. Desactívala en su lugar.')
    }

    const institution = await this.orm.models.InstitutionModel.findByIdAndDelete(_id)
    if (!institution) throw new Error('Institución no encontrada')
    return institution
  }

  async assignUserToInstitution(payload: AssignUserToInstitutionSchema) {
    const { userId, institutionId } = payload
    const user = await this.orm.models.UserInstitutionModel.findById(userId)
    const institution = await this.orm.models.InstitutionModel.findById(institutionId)

    if (!user) throw 'Usuario no encontrado'
    if (!institution) throw 'Institucion no encontrada'

    await this.orm.models.UserInstitutionModel.updateOne({ _id: user._id }, { institution })

    return institution
  }

  async removeUserFromInstitution(payload: RemoveUserFromInstitutionSchema) {
    const { userId, institutionId } = payload
    const user = await this.orm.models.UserInstitutionModel.findById(userId)
    const institution = await this.orm.models.InstitutionModel.findById(institutionId)

    if (!user) throw 'Usuario no encontrado'
    if (!institution) throw 'Institución no encontrada'

    await this.orm.models.InstitutionModel.updateOne({ _id: institutionId }, { $pull: { users: { _id: user._id } } })
    return institution
  }

  async getActiveInstitution(institutionId: string) {
    const institution = await this.orm.models.InstitutionModel.findById(institutionId)

    if (!institution) throw 'Institución no encontrada'
    if (institution.status !== 'active') throw 'Institución inactiva'

    return institution
  }
}
