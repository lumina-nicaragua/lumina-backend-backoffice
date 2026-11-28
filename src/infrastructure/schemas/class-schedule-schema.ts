import { z } from 'zod'

export const asignatureByDaySchema = z.object({
  asignatureId: z.string(),
  day: z.enum(['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES']),
})

export const timeTableSlotSchema = z.object({
  from: z.string(),
  to: z.string(),
  isBreak: z.boolean(),
  asignatures: z.array(asignatureByDaySchema)
})

export const createClassScheduleSchema = z.object({
  courseId: z.string(),
  timeSlots: z.array(timeTableSlotSchema),
  year: z.number()
})
