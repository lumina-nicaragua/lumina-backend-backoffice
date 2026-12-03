import { Course } from './course'
import { Teacher } from './teacher'

export type Assistance = {
  course: Course
  teacher: Teacher
  date: Date
  observation: string
  studentsPresentsId: string[]
  studentsAbsentId: string[]
}
