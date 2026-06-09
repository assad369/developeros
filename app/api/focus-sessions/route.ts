import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { FocusSession } from '@/models/FocusSession'
import { focusSessionSchema } from '@/lib/validations/focus'
import { checkAndAwardAchievements } from '@/lib/achievements'
import mongoose from 'mongoose'

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const limit = parseInt(searchParams.get('limit') ?? '20')

  await connectDB()
  const sessions = await FocusSession.find({ userId: session.user.id })
    .sort({ startTime: -1 })
    .limit(limit)
    .lean()

  return NextResponse.json(sessions)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = focusSessionSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const focusSession = await FocusSession.create({
    ...parsed.data,
    userId: session.user.id,
    startTime: body.startTime ? new Date(body.startTime) : new Date(),
    endTime: body.endTime ? new Date(body.endTime) : new Date(),
  })

  const { newAchievements } = await checkAndAwardAchievements(
    new mongoose.Types.ObjectId(session.user.id)
  )

  return NextResponse.json({ session: focusSession, newAchievements }, { status: 201 })
}
