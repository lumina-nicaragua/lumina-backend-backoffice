import { Schema, model } from 'mongoose'
import { Assistance } from '@/core/interfaces/dtos'

const assistanceSchema = new Schema<Assistance>(
  {
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    teacher: { type: Schema.Types.ObjectId, ref: 'Teacher', required: true },
    date: { type: Date, required: true },
    observation: { type: String, required: true },

    // Se utilizaran solamente los ID de los estudiantes para ahorrar espacio en la base de datos
    studentsPresentsId: [{ type: String }],
    studentsAbsentId: [{ type: String }],
  },
  {
    versionKey: false,
    timestamps: true,
  }
)

export const AssistanceModel = model('Assistance', assistanceSchema)