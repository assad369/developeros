import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { LearningEntry } from '@/models/LearningEntry'
import { learningEntrySchema } from '@/lib/validations/learning'

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')
  const query: Record<string, unknown> = { userId: session.user.id }
  if (category) query.category = category

  await connectDB()
  const entries = await LearningEntry.find(query).sort({ date: -1 }).lean()
  return NextResponse.json(entries)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = learningEntrySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const entry = await LearningEntry.create({ ...parsed.data, userId: session.user.id })
  return NextResponse.json(entry, { status: 201 })
}
