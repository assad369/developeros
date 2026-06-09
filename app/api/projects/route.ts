import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { Project } from '@/models/Project'
import { projectSchema } from '@/lib/validations/goal'

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const milestoneId = searchParams.get('milestoneId')
  const goalId = searchParams.get('goalId')

  const query: Record<string, unknown> = { userId: session.user.id }
  if (milestoneId) query.milestoneId = milestoneId
  if (goalId) query.goalId = goalId

  await connectDB()
  const projects = await Project.find(query).sort({ createdAt: 1 }).lean()
  return NextResponse.json(projects)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = projectSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const project = await Project.create({ ...parsed.data, userId: session.user.id })
  return NextResponse.json(project, { status: 201 })
}
