import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { PortfolioProject } from '@/models/PortfolioProject'
import { portfolioProjectSchema } from '@/lib/validations/portfolio'
import { checkAndAwardAchievements } from '@/lib/achievements'
import mongoose from 'mongoose'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await request.json()
  const parsed = portfolioProjectSchema.partial().safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const project = await PortfolioProject.findOneAndUpdate(
    { _id: id, userId: session.user.id },
    { $set: parsed.data },
    { new: true }
  ).lean()

  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { newAchievements } = await checkAndAwardAchievements(
    new mongoose.Types.ObjectId(session.user.id)
  )

  return NextResponse.json({ project, newAchievements })
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  await connectDB()
  await PortfolioProject.findOneAndDelete({ _id: id, userId: session.user.id })
  return NextResponse.json({ success: true })
}
