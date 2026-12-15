import { Institution, ResponsablePerson, Teacher, UserInstitution, UserRoot } from '../dtos';
import { UserType } from '../dtos/password-reset-token';

export interface IAuthRepository {
  loginUserRoot(email: string, password: string): Promise<{ user: UserRoot; token: string }>
  loginUserInstitution(email: string, password: string): Promise<{ user: UserInstitution; token: string; institution: Institution }>
  loginTeacher(email: string, password: string): Promise<{ teacher: Teacher; token: string; institution: Institution }>
  loginUserResponsable(email: string, password: string): Promise<{ user: ResponsablePerson; token: string }>
  requestPasswordReset(email: string, role: UserType): Promise<void>
}
