import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose'

export interface IKnowledgeNote extends Document {
  userId: Types.ObjectId
  title: string
  content: string
  category: string
  tags: string[]
  createdAt: Date
  updatedAt: Date
}

const KnowledgeNoteSchema = new Schema<IKnowledgeNote>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, default: '' },
    category: { type: String, default: 'general', trim: true },
    tags: [{ type: String }],
  },
  { timestamps: true }
)

KnowledgeNoteSchema.index({ userId: 1, title: 'text', content: 'text', tags: 'text' })

export const KnowledgeNote: Model<IKnowledgeNote> =
  mongoose.models.KnowledgeNote ?? mongoose.model<IKnowledgeNote>('KnowledgeNote', KnowledgeNoteSchema)
