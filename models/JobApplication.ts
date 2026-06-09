import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose'

export type JobStatus =
  | 'draft'
  | 'applied'
  | 'interview_scheduled'
  | 'technical_assessment'
  | 'final_interview'
  | 'offer_received'
  | 'rejected'
  | 'withdrawn'

export interface IJobApplication extends Document {
  userId: Types.ObjectId
  company: string
  position: string
  location?: string
  applyDate: Date
  source?: string
  resumeVersion?: string
  status: JobStatus
  salary?: string
  notes?: string
  jobUrl?: string
  contactPerson?: string
  createdAt: Date
  updatedAt: Date
}

const JobApplicationSchema = new Schema<IJobApplication>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true },
    position: { type: String, required: true, trim: true },
    location: { type: String },
    applyDate: { type: Date, required: true },
    source: { type: String },
    resumeVersion: { type: String },
    status: {
      type: String,
      enum: ['draft', 'applied', 'interview_scheduled', 'technical_assessment', 'final_interview', 'offer_received', 'rejected', 'withdrawn'],
      default: 'applied',
    },
    salary: { type: String },
    notes: { type: String },
    jobUrl: { type: String },
    contactPerson: { type: String },
  },
  { timestamps: true }
)

export const JobApplication: Model<IJobApplication> =
  mongoose.models.JobApplication ?? mongoose.model<IJobApplication>('JobApplication', JobApplicationSchema)
