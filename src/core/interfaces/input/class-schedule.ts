import { createClassScheduleSchema, timeTableSlotSchema, asignatureByDaySchema } from '@/infrastructure/schemas/class-schedule-schema'
import { z } from 'zod'

export type TimeTableSlotInputSchema = z.infer<typeof timeTableSlotSchema>
export type ClassScheduleInputSchema = z.infer<typeof createClassScheduleSchema>
export type AsignatureByDayInputSchema = z.infer<typeof asignatureByDaySchema>