import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { Milestone } from '@/models/Milestone'
import { Project } from '@/models/Project'
import { Task } from '@/models/Task'
import { milestoneSchema } from '@/lib/validations/goal'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await request.json()
  const parsed = milestoneSchema.partial().safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const milestone = await Milestone.findOneAndUpdate(
    { _id: id, userId: session.user.id },
    { $set: parsed.data },
    { new: true }
  )
  if (!milestone) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(milestone)
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  await connectDB()

  const milestone = await Milestone.findOne({ _id: id, userId: session.user.id })
  if (!milestone) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const projects = await Project.find({ milestoneId: id, userId: session.user.id }).lean()
  const projectIds = projects.map((p) => p._id)
  if (projectIds.length > 0) {
    await Task.deleteMany({ projectId: { $in: projectIds }, userId: session.user.id })
    await Project.deleteMany({ milestoneId: id, userId: session.user.id })
  }
  await Milestone.deleteOne({ _id: id, userId: session.user.id })

  return NextResponse.json({ success: true })
}
