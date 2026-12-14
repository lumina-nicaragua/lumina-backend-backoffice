import { Hono } from 'hono'
import { institutionRoute } from './institution-route'
import { userInstitutionRoute } from './user-institution-route'
import { authRoute } from './auth-route'
import { userRootRoute } from './user-root-route'
import { teacherRoute } from './teacher-route'
import { rootTeacherRoute } from './root-teacher-route'
import { rootUserInstitutionRoute } from './root-user-institution-route'
import { matriculeRoute } from './matricule-route'
import { responsableRoute } from './responsable-route'
import { studentRoute } from './student-route'
import { courseRoute } from './course-route'
import { classScheduleRoute } from './class-schedule-route'
import { asignatureRoute } from './asignature-route'
import { authTeacherRoute } from './auth-teacher-route'
import { observationRoute } from './observation-route'
import { periodRoute } from './period-route'
import { taskRoute } from './task-route'
import { calendarEventsRoute } from './calendar-events-route'
import { enrollmentRoute } from './enrollment-route'
import { studentAssistenceRoute } from './student-assistence-route'
import { dailyReportRoute } from './daily-report-route'
import { taskScheduleRoute } from './task-schedule-route'
import { assistanceRoute } from './assistance-route'

export const router = new Hono()

router.route('/institutions', institutionRoute)
router.route('/user-institutions', userInstitutionRoute)
router.route('/auth', authRoute)
router.route('/user-root', userRootRoute)
router.route('/teachers', teacherRoute)
router.route('/root/teachers', rootTeacherRoute)
router.route('/root/institution-users', rootUserInstitutionRoute)
router.route('/matricules', matriculeRoute)
router.route('/responsable', responsableRoute)
router.route('/students', studentRoute)
router.route('/courses', courseRoute)
router.route('/class-schedules', classScheduleRoute)
router.route('/asignatures', asignatureRoute)
router.route('/auth-teacher', authTeacherRoute)
router.route('/observations', observationRoute)
router.route('/periods', periodRoute)
router.route('/tasks', taskRoute)
router.route('/calendar-events', calendarEventsRoute)
router.route('/enrollments', enrollmentRoute)
router.route('/student-assistences', studentAssistenceRoute)
router.route('/daily-reports', dailyReportRoute)
router.route('/task-schedules', taskScheduleRoute)
router.route('/assistances', assistanceRoute)
