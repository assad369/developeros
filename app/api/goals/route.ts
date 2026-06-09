import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { Goal } from '@/models/Goal'
import { goalSchema } from '@/lib/validations/goal'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await connectDB()
  const goals = await Goal.find({ userId: session.user.id }).sort({ createdAt: -1 }).lean()
  return NextResponse.json(goals)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = goalSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const goal = await Goal.create({ ...parsed.data, userId: session.user.id })
  return NextResponse.json(goal, { status: 201 })
}
