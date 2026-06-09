import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { PortfolioProject } from '@/models/PortfolioProject'
import { portfolioProjectSchema } from '@/lib/validations/portfolio'
import { checkAndAwardAchievements } from '@/lib/achievements'
import mongoose from 'mongoose'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await connectDB()
  const projects = await PortfolioProject.find({ userId: session.user.id }).sort({ createdAt: -1 }).lean()
  return NextResponse.json(projects)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = portfolioProjectSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await connectDB()
  const project = await PortfolioProject.create({ ...parsed.data, userId: session.user.id })

  const { newAchievements } = await checkAndAwardAchievements(
    new mongoose.Types.ObjectId(session.user.id)
  )

  return NextResponse.json({ project, newAchievements }, { status: 201 })
}
