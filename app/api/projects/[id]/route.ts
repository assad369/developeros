import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { Project } from '@/models/Project'
import { Task } from '@/models/Task'
import { projectSchema } from '@/lib/validations/goal'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await request.json()
  const parsed = projectSchema.partial().safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const project = await Project.findOneAndUpdate(
    { _id: id, userId: session.user.id },
    { $set: parsed.data },
    { new: true }
  )
  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(project)
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  await connectDB()

  const project = await Project.findOne({ _id: id, userId: session.user.id })
  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await Task.deleteMany({ projectId: id, userId: session.user.id })
  await Project.deleteOne({ _id: id, userId: session.user.id })

  return NextResponse.json({ success: true })
}
