import { Assistance, Student } from '../dtos';

export type CourseAssistance = Partial<Assistance> & {
  studentsPresents: Student[]
  studentsAbsent: Student[]
}