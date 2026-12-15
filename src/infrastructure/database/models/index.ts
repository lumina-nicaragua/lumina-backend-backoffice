import { AsignatureModel } from './asignature-model'
import { AssistanceModel } from './assistance-model'
import { CourseModel } from './course-model'
import { InstitutionModel } from './institution-model'
import { MatriculeModel } from './matricule-model'
import { NotificationModel } from './notification-model'
import { ObservationModel } from './observation-model'
import { PeriodModel } from './period-model'
import { ResponsableModel } from './responsable-model'
import { PasswordResetTokenModel } from './password-reset-token-model'
import { UserRootModel } from './root-user-model'
import { StudentModel } from './student-model'
import { TaskModel } from './task-model'
import { TeacherAuthModel } from './teacher-auth-model'
import { TeacherModel } from './teacher-model'
import { TokenModel } from './token-model'
import { UserInstitutionModel } from './user-institution-model'
import { CalendarEventModel } from './calendar-events-model'
import { EnrollmentModel } from './enrollment-model'
import { EnrollmentHistoryChangesModel } from './enrollment-history-changes-model'
import { StudentAssistenceModel } from './student-assitence-model'
import { DailyReportModel } from './daily-reports-model'
import { DailyClosureModel } from './daily-closures-model'
import { TaskScheduleModel } from './task-schedule-model'
import { ClassScheduleModel } from './class-schedule-model'

export {
  AsignatureModel,
  AssistanceModel,
  CourseModel,
  InstitutionModel,
  MatriculeModel,
  NotificationModel,
  ObservationModel,
  PeriodModel,
  ResponsableModel,
  PasswordResetTokenModel,
  UserRootModel,
  StudentModel,
  TaskModel,
  TeacherAuthModel,
  TeacherModel,
  TokenModel,
  UserInstitutionModel,
  CalendarEventModel,
  EnrollmentModel,
  EnrollmentHistoryChangesModel,
  StudentAssistenceModel,
  DailyReportModel,
  DailyClosureModel,
  TaskScheduleModel,
  ClassScheduleModel,
}

export type ModelORM = {
  AsignatureModel: typeof AsignatureModel,
  AssistanceModel: typeof AssistanceModel,
  CourseModel: typeof CourseModel,
  InstitutionModel: typeof InstitutionModel,
  MatriculeModel: typeof MatriculeModel,
  NotificationModel: typeof NotificationModel,
  ObservationModel: typeof ObservationModel,
  PeriodModel: typeof PeriodModel,
  ResponsableModel: typeof ResponsableModel,
  PasswordResetTokenModel: typeof PasswordResetTokenModel,
  UserRootModel: typeof UserRootModel,
  StudentModel: typeof StudentModel,
  TaskModel: typeof TaskModel,
  TeacherAuthModel: typeof TeacherAuthModel,
  TeacherModel: typeof TeacherModel,
  TokenModel: typeof TokenModel,
  UserInstitutionModel: typeof UserInstitutionModel,
  CalendarEventModel: typeof CalendarEventModel,
  EnrollmentModel: typeof EnrollmentModel,
  EnrollmentHistoryChangesModel: typeof EnrollmentHistoryChangesModel,
  StudentAssistenceModel: typeof StudentAssistenceModel,
  DailyReportModel: typeof DailyReportModel,
  DailyClosureModel: typeof DailyClosureModel,
  TaskScheduleModel: typeof TaskScheduleModel,
  ClassScheduleModel: typeof ClassScheduleModel,
}