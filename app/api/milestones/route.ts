import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { Milestone } from '@/models/Milestone'
import { milestoneSchema } from '@/lib/validations/goal'

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const goalId = searchParams.get('goalId')

  const query: Record<string, unknown> = { userId: session.user.id }
  if (goalId) query.goalId = goalId

  await connectDB()
  const milestones = await Milestone.find(query).sort({ order: 1, createdAt: 1 }).lean()
  return NextResponse.json(milestones)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = milestoneSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const milestone = await Milestone.create({ ...parsed.data, userId: session.user.id })
  return NextResponse.json(milestone, { status: 201 })
}
