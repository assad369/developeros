import type { Types } from 'mongoose'
import { Achievement, type AchievementType } from '@/models/Achievement'
import { HabitLog } from '@/models/HabitLog'
import { FocusSession } from '@/models/FocusSession'
import { PortfolioProject } from '@/models/PortfolioProject'
import { JobApplication } from '@/models/JobApplication'
import { Goal } from '@/models/Goal'
import { format, subDays } from 'date-fns'

interface AchievementDef {
  type: AchievementType
  title: string
  description: string
  check: (userId: Types.ObjectId) => Promise<boolean>
}

async function checkHabitStreak(userId: Types.ObjectId, days: number): Promise<boolean> {
  const dates = Array.from({ length: days }, (_, i) =>
    format(subDays(new Date(), i), 'yyyy-MM-dd')
  )
  const logs = await HabitLog.find({ userId, date: { $in: dates }, completed: true })
  const uniqueDays = new Set(logs.map((l) => l.date))
  return uniqueDays.size >= days
}

const ACHIEVEMENTS: AchievementDef[] = [
  {
    type: '7_day_habit_streak',
    title: '7-Day Habit Streak',
    description: 'Completed at least one habit every day for 7 consecutive days.',
    check: (userId) => checkHabitStreak(userId, 7),
  },
  {
    type: '100_focus_hours',
    title: '100 Focus Hours',
    description: 'Accumulated 100 hours of focused work sessions.',
    check: async (userId) => {
      const result = await FocusSession.aggregate([
        { $match: { userId } },
        { $group: { _id: null, total: { $sum: '$durationMinutes' } } },
      ])
      return (result[0]?.total ?? 0) >= 6000
    },
  },
  {
    type: 'first_portfolio_project',
    title: 'First Launch',
    description: 'Completed or published your first portfolio project.',
    check: async (userId) => {
      const count = await PortfolioProject.countDocuments({
        userId,
        status: { $in: ['completed', 'published'] },
      })
      return count >= 1
    },
  },
  {
    type: '50_job_applications',
    title: 'Job Hunter',
    description: 'Submitted 50 job applications.',
    check: async (userId) => {
      const count = await JobApplication.countDocuments({ userId, status: { $ne: 'draft' } })
      return count >= 50
    },
  },
  {
    type: 'first_goal_completed',
    title: 'First Goal Achieved',
    description: 'Completed your first long-term goal.',
    check: async (userId) => {
      const count = await Goal.countDocuments({ userId, status: 'completed' })
      return count >= 1
    },
  },
]

export async function checkAndAwardAchievements(
  userId: Types.ObjectId
): Promise<{ newAchievements: Array<{ title: string; description: string }> }> {
  const newAchievements: Array<{ title: string; description: string }> = []

  for (const def of ACHIEVEMENTS) {
    const existing = await Achievement.findOne({ userId, type: def.type })
    if (existing) continue

    const earned = await def.check(userId)
    if (earned) {
      await Achievement.create({
        userId,
        type: def.type,
        title: def.title,
        description: def.description,
        earnedAt: new Date(),
      })
      newAchievements.push({ title: def.title, description: def.description })
    }
  }

  return { newAchievements }
}
