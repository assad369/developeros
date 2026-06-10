import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { Note } from '@/models/Note'
import { noteSchema } from '@/lib/validations/note'

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search')

  const query: Record<string, unknown> = { userId: session.user.id }
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } },
    ]
  }

  await connectDB()
  const notes = await Note.find(query).sort({ isPinned: -1, updatedAt: -1 }).lean()
  return NextResponse.json(notes)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = noteSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const note = await Note.create({ ...parsed.data, userId: session.user.id })
  return NextResponse.json(note, { status: 201 })
}
