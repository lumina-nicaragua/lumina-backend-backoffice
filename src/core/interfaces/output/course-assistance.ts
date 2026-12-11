import { Assistance, Student } from '../dtos';

export type CourseAssistance = Partial<Assistance> & {
  _id: string
  studentsPresents: Student[]
  studentsAbsent: Student[]
}