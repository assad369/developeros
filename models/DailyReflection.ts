import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose'

export interface IDailyReflection extends Document {
  userId: Types.ObjectId
  date: string
  accomplishments: string
  learned: string
  wentWell: string
  challenges: string
  improvements: string
  mood: number
  energy: number
  focus: number
  motivation: number
  createdAt: Date
  updatedAt: Date
}

const DailyReflectionSchema = new Schema<IDailyReflection>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: String, required: true },
    accomplishments: { type: String, default: '' },
    learned: { type: String, default: '' },
    wentWell: { type: String, default: '' },
    challenges: { type: String, default: '' },
    improvements: { type: String, default: '' },
    mood: { type: Number, min: 1, max: 10, default: 5 },
    energy: { type: Number, min: 1, max: 10, default: 5 },
    focus: { type: Number, min: 1, max: 10, default: 5 },
    motivation: { type: Number, min: 1, max: 10, default: 5 },
  },
  { timestamps: true }
)

DailyReflectionSchema.index({ userId: 1, date: 1 }, { unique: true })

export const DailyReflection: Model<IDailyReflection> =
  mongoose.models.DailyReflection ?? mongoose.model<IDailyReflection>('DailyReflection', DailyReflectionSchema)
