import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose'

export type GoalPriority = 'low' | 'medium' | 'high' | 'critical'
export type GoalStatus = 'not_started' | 'in_progress' | 'completed' | 'paused'

export interface IGoal extends Document {
  userId: Types.ObjectId
  title: string
  description?: string
  targetDate?: Date
  priority: GoalPriority
  status: GoalStatus
  progressPercent: number
  createdAt: Date
  updatedAt: Date
}

const GoalSchema = new Schema<IGoal>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    targetDate: { type: Date },
    priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    status: { type: String, enum: ['not_started', 'in_progress', 'completed', 'paused'], default: 'not_started' },
    progressPercent: { type: Number, min: 0, max: 100, default: 0 },
  },
  { timestamps: true }
)

export const Goal: Model<IGoal> =
  mongoose.models.Goal ?? mongoose.model<IGoal>('Goal', GoalSchema)
