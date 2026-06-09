import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose'

export type SessionCategory =
  | 'deep_work'
  | 'learning'
  | 'project_development'
  | 'meetings'
  | 'research'
  | 'entertainment'
  | 'personal'

export interface IFocusSession extends Document {
  userId: Types.ObjectId
  taskId?: Types.ObjectId
  category: SessionCategory
  startTime: Date
  endTime?: Date
  durationMinutes: number
  notes?: string
  createdAt: Date
}

const FocusSessionSchema = new Schema<IFocusSession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    taskId: { type: Schema.Types.ObjectId, ref: 'Task' },
    category: {
      type: String,
      enum: ['deep_work', 'learning', 'project_development', 'meetings', 'research', 'entertainment', 'personal'],
      default: 'deep_work',
    },
    startTime: { type: Date, required: true },
    endTime: { type: Date },
    durationMinutes: { type: Number, default: 0 },
    notes: { type: String },
  },
  { timestamps: true }
)

FocusSessionSchema.index({ userId: 1, startTime: -1 })

export const FocusSession: Model<IFocusSession> =
  mongoose.models.FocusSession ?? mongoose.model<IFocusSession>('FocusSession', FocusSessionSchema)
