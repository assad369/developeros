import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { Task } from '@/models/Task'
import { taskSchema } from '@/lib/validations/task'

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')
  const projectId = searchParams.get('projectId')

  const query: Record<string, unknown> = { userId: session.user.id }
  if (status) query.status = status
  if (projectId) query.projectId = projectId

  await connectDB()
  const tasks = await Task.find(query).sort({ dueDate: 1, priority: -1, createdAt: -1 }).lean()
  return NextResponse.json(tasks)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = taskSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const task = await Task.create({ ...parsed.data, userId: session.user.id })
  return NextResponse.json(task, { status: 201 })
}
