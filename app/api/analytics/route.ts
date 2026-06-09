import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { Task } from '@/models/Task'
import { FocusSession } from '@/models/FocusSession'
import { LearningEntry } from '@/models/LearningEntry'
import { Habit } from '@/models/Habit'
import { HabitLog } from '@/models/HabitLog'
import { Goal } from '@/models/Goal'
import { Skill } from '@/models/Skill'
import { JobApplication } from '@/models/JobApplication'
import { subDays, format } from 'date-fns'
import mongoose from 'mongoose'

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const days = parseInt(searchParams.get('days') ?? '30')
  const userId = session.user.id

  await connectDB()

  const startDate = subDays(new Date(), days)

  const [
    taskCompletionByDay,
    focusByCategory,
    goals,
    skills,
    habits,
    habitLogs,
    learningHours,
    jobStats,
  ] = await Promise.all([
    // Tasks completed per day (last N days)
    Task.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId), status: 'completed', updatedAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$updatedAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    // Focus sessions by category
    FocusSession.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId), startTime: { $gte: startDate } } },
      { $group: { _id: '$category', totalMinutes: { $sum: '$durationMinutes' } } },
    ]),
    Goal.find({ userId }).lean(),
    Skill.find({ userId }).sort({ rating: -1 }).lean(),
    Habit.find({ userId, isActive: true }).lean(),
    HabitLog.find({ userId, date: { $gte: format(startDate, 'yyyy-MM-dd') } }).lean(),
    // Learning hours by date
    LearningEntry.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId), date: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          totalMinutes: { $sum: '$durationMinutes' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    // Job application stats
    JobApplication.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ])

  // Compute habit completion rates
  const habitCompletionRates = habits.map((habit) => {
    const logs = habitLogs.filter((l) => String(l.habitId) === String(habit._id))
    const completed = logs.filter((l) => l.completed).length
    return {
      name: habit.title,
      completed,
      total: days,
      rate: Math.round((completed / days) * 100),
    }
  })

  return NextResponse.json({
    taskCompletionByDay,
    focusByCategory,
    goals: goals.map((g) => ({ name: g.title, progress: g.progressPercent, status: g.status })),
    skills: skills.map((s) => ({ name: s.name, rating: s.rating, hours: s.learningHours })),
    habitCompletionRates,
    learningHours,
    jobStats,
  })
}
