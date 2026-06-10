import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose'

export interface INote extends Document {
  userId: Types.ObjectId
  title: string
  content: string
  isPinned: boolean
  color: string
  createdAt: Date
  updatedAt: Date
}

const NoteSchema = new Schema<INote>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'Untitled', trim: true },
    content: { type: String, default: '' },
    isPinned: { type: Boolean, default: false },
    color: { type: String, default: 'default', enum: ['default', 'yellow', 'green', 'blue', 'pink'] },
  },
  { timestamps: true }
)

export const Note: Model<INote> =
  mongoose.models.Note ?? mongoose.model<INote>('Note', NoteSchema)
