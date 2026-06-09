import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose'

export type PortfolioStatus = 'planning' | 'in_progress' | 'completed' | 'published'

export interface IPortfolioProject extends Document {
  userId: Types.ObjectId
  name: string
  description?: string
  techStack: string[]
  githubUrl?: string
  liveUrl?: string
  imageUrl?: string
  startDate?: Date
  completionDate?: Date
  progressPercent: number
  status: PortfolioStatus
  featured: boolean
  createdAt: Date
  updatedAt: Date
}

const PortfolioProjectSchema = new Schema<IPortfolioProject>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String },
    techStack: [{ type: String }],
    githubUrl: { type: String },
    liveUrl: { type: String },
    imageUrl: { type: String },
    startDate: { type: Date },
    completionDate: { type: Date },
    progressPercent: { type: Number, min: 0, max: 100, default: 0 },
    status: {
      type: String,
      enum: ['planning', 'in_progress', 'completed', 'published'],
      default: 'planning',
    },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export const PortfolioProject: Model<IPortfolioProject> =
  mongoose.models.PortfolioProject ?? mongoose.model<IPortfolioProject>('PortfolioProject', PortfolioProjectSchema)
