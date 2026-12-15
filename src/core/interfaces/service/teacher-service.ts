import { TeacherSchema } from '@/infrastructure/schemas/teacher-schema'
import { Teacher } from '../dtos'

export interface ITeacherRepository {
  createTeacher(institutionId: string, payload: TeacherSchema): Promise<Teacher>
  getTeachers(institutionId: string): Promise<Teacher[]>
  getTeacherById(id: string, institutionId: string): Promise<Teacher>
  updateTeacher(institutionId: string, payload: TeacherSchema, id: string): Promise<Teacher | null>
  deleteTeacher(id: string, institutionId: string): Promise<void>
  getTeacherByEmail(email: string): Promise<Teacher>
  getTeacherMinimalByEmail(email: string): Promise<Partial<Teacher>>
  getActiveTeacherByEmail(email: string): Promise<Teacher | null>
  updatePassword(teacherId: string, passwordHash: string): Promise<void>
}