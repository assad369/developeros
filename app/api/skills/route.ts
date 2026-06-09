import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { Skill } from '@/models/Skill'
import { skillSchema } from '@/lib/validations/skill'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await connectDB()
  const skills = await Skill.find({ userId: session.user.id }).sort({ name: 1 }).lean()
  return NextResponse.json(skills)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = skillSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const skill = await Skill.create({ ...parsed.data, userId: session.user.id })
  return NextResponse.json(skill, { status: 201 })
}
