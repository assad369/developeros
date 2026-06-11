import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose'

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'
export type TaskStatus = 'todo' | 'in_progress' | 'completed' | 'cancelled'

export interface ISubtask {
  title: string
  completed: boolean
}

export interface ITask extends Document {
  projectId?: Types.ObjectId
  userId: Types.ObjectId
  title: string
  description?: string
  dueDate?: Date
  scheduledStart?: Date
  scheduledEnd?: Date
  priority: TaskPriority
  status: TaskStatus
  tags: string[]
  estimatedMinutes?: number
  actualMinutes: number
  timerRunning: boolean
  timerStartedAt?: Date
  subtasks: ISubtask[]
  notes?: string
  createdAt: Date
  updatedAt: Date
}

const SubtaskSchema = new Schema<ISubtask>(
  {
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
  },
  { _id: false }
)

const TaskSchema = new Schema<ITask>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    dueDate: { type: Date },
    scheduledStart: { type: Date },
    scheduledEnd: { type: Date },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    status: { type: String, enum: ['todo', 'in_progress', 'completed', 'cancelled'], default: 'todo' },
    tags: [{ type: String }],
    estimatedMinutes: { type: Number },
    actualMinutes: { type: Number, default: 0 },
    timerRunning: { type: Boolean, default: false },
    timerStartedAt: { type: Date },
    subtasks: [SubtaskSchema],
    notes: { type: String },
  },
  { timestamps: true }
)

export const Task: Model<ITask> =
  mongoose.models.Task ?? mongoose.model<ITask>('Task', TaskSchema)
