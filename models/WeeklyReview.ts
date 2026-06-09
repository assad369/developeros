import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose'

export interface IWeeklyReview extends Document {
  userId: Types.ObjectId
  weekStart: string
  achievement: string
  challenge: string
  lessons: string
  productivityScore: number
  nextWeekPriorities: string[]
  createdAt: Date
  updatedAt: Date
}

const WeeklyReviewSchema = new Schema<IWeeklyReview>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    weekStart: { type: String, required: true },
    achievement: { type: String, default: '' },
    challenge: { type: String, default: '' },
    lessons: { type: String, default: '' },
    productivityScore: { type: Number, min: 1, max: 10, default: 5 },
    nextWeekPriorities: [{ type: String }],
  },
  { timestamps: true }
)

WeeklyReviewSchema.index({ userId: 1, weekStart: 1 }, { unique: true })

export const WeeklyReview: Model<IWeeklyReview> =
  mongoose.models.WeeklyReview ?? mongoose.model<IWeeklyReview>('WeeklyReview', WeeklyReviewSchema)
