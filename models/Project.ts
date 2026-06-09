import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose'

export type ProjectStatus = 'planning' | 'in_progress' | 'completed' | 'paused'

export interface IProject extends Document {
  milestoneId: Types.ObjectId
  goalId: Types.ObjectId
  userId: Types.ObjectId
  title: string
  description?: string
  status: ProjectStatus
  progressPercent: number
  githubUrl?: string
  liveUrl?: string
  createdAt: Date
  updatedAt: Date
}

const ProjectSchema = new Schema<IProject>(
  {
    milestoneId: { type: Schema.Types.ObjectId, ref: 'Milestone', required: true, index: true },
    goalId: { type: Schema.Types.ObjectId, ref: 'Goal', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    status: { type: String, enum: ['planning', 'in_progress', 'completed', 'paused'], default: 'planning' },
    progressPercent: { type: Number, min: 0, max: 100, default: 0 },
    githubUrl: { type: String },
    liveUrl: { type: String },
  },
  { timestamps: true }
)

export const Project: Model<IProject> =
  mongoose.models.Project ?? mongoose.model<IProject>('Project', ProjectSchema)
