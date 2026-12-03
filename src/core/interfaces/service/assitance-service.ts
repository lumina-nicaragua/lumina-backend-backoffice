import { AssitanceSchema } from '@/infrastructure/schemas/assitance-schema'
import { Assistance } from '../dtos'
import { CourseAssistance } from '../output/course-assistance'

/**
 * se crea para mantener la compatibilidad con el codigo existente.
 * en su lugar usar: student-assistence-repository.ts
 */
export interface IAssistanceService {
  /**
   * crea una asistencia multimple por clase
   * este metodo va a ser removido en un futuro
   * 
   */
  createAssistance(assitance: AssitanceSchema, teacherId: string, institutionId: string): Promise<Assistance>

  /**
   * Obtiene la asistencia de un curso por fecha
   */
  getAssistanceByCourseAndDate(courseId: string, date: string, institutionId: string): Promise<CourseAssistance | null>
}
