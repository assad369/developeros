import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose'

export type HabitFrequency = 'daily' | 'weekly'

export interface IHabit extends Document {
  userId: Types.ObjectId
  title: string
  description?: string
  frequency: HabitFrequency
  targetCount: number
  color: string
  icon?: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const HabitSchema = new Schema<IHabit>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    frequency: { type: String, enum: ['daily', 'weekly'], default: 'daily' },
    targetCount: { type: Number, default: 1 },
    color: { type: String, default: '#6366f1' },
    icon: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export const Habit: Model<IHabit> =
  mongoose.models.Habit ?? mongoose.model<IHabit>('Habit', HabitSchema)
