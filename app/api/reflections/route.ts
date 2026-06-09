import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { DailyReflection } from '@/models/DailyReflection'
import { WeeklyReview } from '@/models/WeeklyReview'
import { dailyReflectionSchema, weeklyReviewSchema } from '@/lib/validations/reflection'

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type') ?? 'daily'
  const limit = parseInt(searchParams.get('limit') ?? '30')

  await connectDB()

  if (type === 'weekly') {
    const reviews = await WeeklyReview.find({ userId: session.user.id })
      .sort({ weekStart: -1 }).limit(limit).lean()
    return NextResponse.json(reviews)
  }

  const reflections = await DailyReflection.find({ userId: session.user.id })
    .sort({ date: -1 }).limit(limit).lean()
  return NextResponse.json(reflections)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { type } = body

  await connectDB()

  if (type === 'weekly') {
    const parsed = weeklyReviewSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

    const review = await WeeklyReview.findOneAndUpdate(
      { userId: session.user.id, weekStart: parsed.data.weekStart },
      { $set: { ...parsed.data, userId: session.user.id } },
      { upsert: true, new: true }
    ).lean()

    return NextResponse.json(review)
  }

  const parsed = dailyReflectionSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const reflection = await DailyReflection.findOneAndUpdate(
    { userId: session.user.id, date: parsed.data.date },
    { $set: { ...parsed.data, userId: session.user.id } },
    { upsert: true, new: true }
  ).lean()

  return NextResponse.json(reflection)
}
