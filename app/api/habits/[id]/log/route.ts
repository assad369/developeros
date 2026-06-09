import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { HabitLog } from '@/models/HabitLog'
import { format } from 'date-fns'
import { checkAndAwardAchievements } from '@/lib/achievements'
import mongoose from 'mongoose'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id: habitId } = await params
  const { date, completed, count } = await request.json() as { date?: string; completed: boolean; count?: number }
  const logDate = date ?? format(new Date(), 'yyyy-MM-dd')

  await connectDB()
  const log = await HabitLog.findOneAndUpdate(
    { userId: session.user.id, habitId, date: logDate },
    { $set: { completed, count: count ?? (completed ? 1 : 0) } },
    { upsert: true, new: true }
  ).lean()

  const { newAchievements } = await checkAndAwardAchievements(
    new mongoose.Types.ObjectId(session.user.id)
  )

  return NextResponse.json({ log, newAchievements })
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id: habitId } = await params
  const { searchParams } = new URL(request.url)
  const startDate = searchParams.get('start')
  const endDate = searchParams.get('end')

  await connectDB()
  const query: Record<string, unknown> = { userId: session.user.id }
  // allow the client to request logs for a single habit (`/habits/:id/log`) or
  // for all habits using the special id `all` (e.g. `/habits/all/log`). When
  // `all` is provided, don't add `habitId` to the query to avoid ObjectId cast
  // errors in Mongoose.
  if (habitId && habitId !== 'all' && mongoose.isValidObjectId(habitId)) {
    query.habitId = new mongoose.Types.ObjectId(habitId)
  }
  if (startDate && endDate) query.date = { $gte: startDate, $lte: endDate }

  const logs = await HabitLog.find(query).sort({ date: -1 }).lean()
  return NextResponse.json(logs)
}
