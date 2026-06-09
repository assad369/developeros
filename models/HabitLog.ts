import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose'

export interface IHabitLog extends Document {
  userId: Types.ObjectId
  habitId: Types.ObjectId
  date: string
  completed: boolean
  count: number
  createdAt: Date
}

const HabitLogSchema = new Schema<IHabitLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    habitId: { type: Schema.Types.ObjectId, ref: 'Habit', required: true, index: true },
    date: { type: String, required: true },
    completed: { type: Boolean, default: false },
    count: { type: Number, default: 0 },
  },
  { timestamps: true }
)

HabitLogSchema.index({ habitId: 1, date: 1 }, { unique: true })

export const HabitLog: Model<IHabitLog> =
  mongoose.models.HabitLog ?? mongoose.model<IHabitLog>('HabitLog', HabitLogSchema)
