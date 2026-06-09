import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { Habit } from '@/models/Habit'
import { habitSchema } from '@/lib/validations/habit'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await connectDB()
  const habits = await Habit.find({ userId: session.user.id }).sort({ createdAt: 1 }).lean()
  return NextResponse.json(habits)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = habitSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const habit = await Habit.create({ ...parsed.data, userId: session.user.id })
  return NextResponse.json(habit, { status: 201 })
}
