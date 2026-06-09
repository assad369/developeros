import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { Task } from '@/models/Task'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const { action } = await request.json() as { action: 'start' | 'stop' | 'pause' }

  await connectDB()
  const task = await Task.findOne({ _id: id, userId: session.user.id })
  if (!task) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (action === 'start') {
    task.timerRunning = true
    task.timerStartedAt = new Date()
  } else if (action === 'stop' || action === 'pause') {
    if (task.timerRunning && task.timerStartedAt) {
      const elapsed = Math.round((Date.now() - task.timerStartedAt.getTime()) / 60000)
      task.actualMinutes += elapsed
    }
    task.timerRunning = false
    task.timerStartedAt = undefined
  }

  await task.save()
  return NextResponse.json(task.toObject())
}
