import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose'

export type AchievementType =
  | '7_day_habit_streak'
  | '30_day_learning_streak'
  | '100_focus_hours'
  | 'first_portfolio_project'
  | '50_job_applications'
  | '7_day_productivity_streak'
  | 'first_goal_completed'
  | '10_goals_completed'
  | 'custom'

export interface IAchievement extends Document {
  userId: Types.ObjectId
  type: AchievementType
  title: string
  description: string
  earnedAt: Date
  metadata?: Record<string, unknown>
}

const AchievementSchema = new Schema<IAchievement>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['7_day_habit_streak', '30_day_learning_streak', '100_focus_hours', 'first_portfolio_project', '50_job_applications', '7_day_productivity_streak', 'first_goal_completed', '10_goals_completed', 'custom'],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    earnedAt: { type: Date, required: true },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
)

AchievementSchema.index({ userId: 1, type: 1 })

export const Achievement: Model<IAchievement> =
  mongoose.models.Achievement ?? mongoose.model<IAchievement>('Achievement', AchievementSchema)
