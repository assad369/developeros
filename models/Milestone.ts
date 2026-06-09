import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose'

export type MilestoneStatus = 'not_started' | 'in_progress' | 'completed'

export interface IMilestone extends Document {
  goalId: Types.ObjectId
  userId: Types.ObjectId
  title: string
  description?: string
  status: MilestoneStatus
  order: number
  targetDate?: Date
  createdAt: Date
  updatedAt: Date
}

const MilestoneSchema = new Schema<IMilestone>(
  {
    goalId: { type: Schema.Types.ObjectId, ref: 'Goal', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    status: { type: String, enum: ['not_started', 'in_progress', 'completed'], default: 'not_started' },
    order: { type: Number, default: 0 },
    targetDate: { type: Date },
  },
  { timestamps: true }
)

export const Milestone: Model<IMilestone> =
  mongoose.models.Milestone ?? mongoose.model<IMilestone>('Milestone', MilestoneSchema)
