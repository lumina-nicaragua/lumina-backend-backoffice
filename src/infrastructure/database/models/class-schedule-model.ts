import { AsignatureByDay, ClassSchedule, TimeTableSlot } from '@/core/interfaces/dtos';
import { model, Schema } from 'mongoose';

const dayOfWeekEnum = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES']

const asignatureByDaySchema = new Schema<AsignatureByDay>(
  {
    asignature: { type: Schema.Types.ObjectId, ref: 'Asignature', default: null },
    dayOfWeek: { type: String, enum: dayOfWeekEnum, required: true }
  },
  {
    timestamps: false,
    versionKey: false
  }
)

const timeTableSlotSchema = new Schema<TimeTableSlot>(
  {
    asignatures: { type: [asignatureByDaySchema], default: [] },
    startTime: { type: String },
    endTime: { type: String },
    isBreak: { type: Boolean }
  },
  {
    timestamps: false,
    versionKey: false
  }
)

const classScheduleSchema = new Schema<ClassSchedule>(
  {
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    timeSlots: { type: [timeTableSlotSchema], default: [] },
    institution: { type: Schema.Types.ObjectId, ref: 'Institution', required: true },
    year: { type: Number, required: true }
  },
  {
    timestamps: false,
    versionKey: false
  }
)

export const ClassScheduleModel = model<ClassSchedule>('classSchedule', classScheduleSchema)