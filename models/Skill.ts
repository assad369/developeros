import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose'

export interface ISkillHistoryEntry {
  date: Date
  rating: number
  learningHours: number
  notes?: string
}

export interface ISkill extends Document {
  userId: Types.ObjectId
  name: string
  category: string
  rating: number
  learningHours: number
  history: ISkillHistoryEntry[]
  createdAt: Date
  updatedAt: Date
}

const SkillHistorySchema = new Schema<ISkillHistoryEntry>(
  {
    date: { type: Date, required: true },
    rating: { type: Number, min: 1, max: 10, required: true },
    learningHours: { type: Number, default: 0 },
    notes: { type: String },
  },
  { _id: false }
)

const SkillSchema = new Schema<ISkill>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, default: 'general', trim: true },
    rating: { type: Number, min: 1, max: 10, default: 1 },
    learningHours: { type: Number, default: 0 },
    history: [SkillHistorySchema],
  },
  { timestamps: true }
)

export const Skill: Model<ISkill> =
  mongoose.models.Skill ?? mongoose.model<ISkill>('Skill', SkillSchema)
