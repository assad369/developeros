import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose'

export type LearningDifficulty = 'beginner' | 'intermediate' | 'advanced'
export type LearningCategory =
  | 'frontend'
  | 'backend'
  | 'mobile'
  | 'devops'
  | 'database'
  | 'algorithms'
  | 'system_design'
  | 'soft_skills'
  | 'other'

export interface ILearningEntry extends Document {
  userId: Types.ObjectId
  date: Date
  topic: string
  notes: string
  resources: string[]
  category: LearningCategory
  difficulty: LearningDifficulty
  durationMinutes: number
  tags: string[]
  createdAt: Date
  updatedAt: Date
}

const LearningEntrySchema = new Schema<ILearningEntry>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: Date, required: true, index: true },
    topic: { type: String, required: true, trim: true },
    notes: { type: String, default: '' },
    resources: [{ type: String }],
    category: {
      type: String,
      enum: ['frontend', 'backend', 'mobile', 'devops', 'database', 'algorithms', 'system_design', 'soft_skills', 'other'],
      default: 'other',
    },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    durationMinutes: { type: Number, default: 0 },
    tags: [{ type: String }],
  },
  { timestamps: true }
)

export const LearningEntry: Model<ILearningEntry> =
  mongoose.models.LearningEntry ?? mongoose.model<ILearningEntry>('LearningEntry', LearningEntrySchema)
