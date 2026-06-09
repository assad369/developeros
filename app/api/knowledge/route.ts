import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { KnowledgeNote } from '@/models/KnowledgeNote'
import { knowledgeNoteSchema } from '@/lib/validations/learning'

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')
  const search = searchParams.get('search')

  const query: Record<string, unknown> = { userId: session.user.id }
  if (category && category !== 'all') query.category = category
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } },
    ]
  }

  await connectDB()
  const notes = await KnowledgeNote.find(query).sort({ updatedAt: -1 }).lean()
  return NextResponse.json(notes)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = knowledgeNoteSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const note = await KnowledgeNote.create({ ...parsed.data, userId: session.user.id })
  return NextResponse.json(note, { status: 201 })
}
