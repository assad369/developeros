import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { Skill } from '@/models/Skill'
import { skillSchema, skillEvaluationSchema } from '@/lib/validations/skill'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await request.json()

  if (body.evaluation) {
    const evalParsed = skillEvaluationSchema.safeParse(body.evaluation)
    if (!evalParsed.success) return NextResponse.json({ error: evalParsed.error.flatten() }, { status: 400 })

    await connectDB()
    const skill = await Skill.findOneAndUpdate(
      { _id: id, userId: session.user.id },
      {
        $set: { rating: evalParsed.data.rating, learningHours: evalParsed.data.learningHours },
        $push: { history: { date: new Date(), ...evalParsed.data } },
      },
      { new: true }
    ).lean()

    if (!skill) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(skill)
  }

  const parsed = skillSchema.partial().safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const skill = await Skill.findOneAndUpdate(
    { _id: id, userId: session.user.id },
    { $set: parsed.data },
    { new: true }
  ).lean()

  if (!skill) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(skill)
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  await connectDB()
  await Skill.findOneAndDelete({ _id: id, userId: session.user.id })
  return NextResponse.json({ success: true })
}
