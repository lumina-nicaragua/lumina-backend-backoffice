import { ResponsablePersonSchema, ResponsablePersonUpdate } from '@/infrastructure/schemas/responsable-schema'
import { ResponsablePerson } from '../dtos'

export interface IResponsableRepository {
  /**
   * Crea un nuevo responsable para una institución o retorna el existente si ya está registrado
   */
  createResponsable(responsable: ResponsablePersonSchema, institutionId: string): Promise<ResponsablePerson>

  /**
   * Actualiza los datos de un responsable existente
   */
  updateResponsable(responsable: ResponsablePersonUpdate): Promise<void>

  /**
   * Obtiene todos los responsables registrados
   */
  getAllResponsables(institutionId: string): Promise<ResponsablePerson[]>

  /**
   * Busca un responsable por su ID (retorna null si no existe)
   */
  getResponsableById(id: string): Promise<ResponsablePerson | null>

  /**
   * Obtiene un responsable activo por su ID o lanza un error si no existe
   */
  getActiveResponsable(id: string): Promise<ResponsablePerson>

  /**
   * Obtiene un responsable activo por su correo electrónico (retorna null si no existe)
   */
  getActiveResponsableByEmail(email: string): Promise<ResponsablePerson | null>

  /**
   * Actualiza la contraseña (hash) de un responsable
   */
  updatePassword(id: string, passwordHash: string): Promise<void>

  /**
   * Busca responsables de una institución por nombre, identificación o teléfono
   */
  searchResponsable(search: string, institutionId: string): Promise<ResponsablePerson[]>

  /**
   * Obtienes todos los responsables por curso
   * @param courseId id del curso
   */
  getResponsablesByCourse(courseId: string): Promise<ResponsablePerson[]>

  /**
   * Obtiene un responsable activo por id y institución
   */
  getActiveResponsableById(responsableId: string, institutionId: string): Promise<ResponsablePerson>

  /**
   * Envia el correo de bienvenida con el token de reseteo de contraseña
   */
  sendManualWelcomeMail(responsableId: string, institutionId: string): Promise<void>
}
