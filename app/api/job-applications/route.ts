import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { JobApplication } from '@/models/JobApplication'
import { jobApplicationSchema } from '@/lib/validations/job'
import { checkAndAwardAchievements } from '@/lib/achievements'
import mongoose from 'mongoose'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await connectDB()
  const jobs = await JobApplication.find({ userId: session.user.id }).sort({ applyDate: -1 }).lean()
  return NextResponse.json(jobs)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = jobApplicationSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const job = await JobApplication.create({ ...parsed.data, userId: session.user.id })

  const { newAchievements } = await checkAndAwardAchievements(
    new mongoose.Types.ObjectId(session.user.id)
  )

  return NextResponse.json({ job, newAchievements }, { status: 201 })
}
