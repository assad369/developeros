import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { Task } from '@/models/Task'
import { Goal } from '@/models/Goal'
import { FocusSession } from '@/models/FocusSession'
import { Habit } from '@/models/Habit'
import { HabitLog } from '@/models/HabitLog'
import { Achievement } from '@/models/Achievement'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { AICoachPanel } from '@/components/ai/AICoachPanel'
import {
  CheckSquare,
  Target,
  Clock,
  Trophy,
  TrendingUp,
  Activity,
} from 'lucide-react'
import { format } from 'date-fns'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Dashboard' }

export default async function DashboardPage() {
  const session = await auth()
  const userId = session!.user!.id

  await connectDB()

  const today = format(new Date(), 'yyyy-MM-dd')

  const [
    todayTasks,
    activeGoals,
    focusSessions,
    habits,
    todayHabitLogs,
    achievements,
    completedTasksToday,
  ] = await Promise.all([
    Task.find({ userId, status: { $ne: 'completed' } }).sort({ dueDate: 1, priority: -1 }).limit(8).lean(),
    Goal.find({ userId, status: { $in: ['not_started', 'in_progress'] } }).sort({ priority: -1 }).limit(5).lean(),
    FocusSession.aggregate([
      { $match: { userId: { $oid: userId } } },
      { $group: { _id: null, totalMinutes: { $sum: '$durationMinutes' } } },
    ]).catch(() => []),
    Habit.find({ userId, isActive: true }).lean(),
    HabitLog.find({ userId, date: today }).lean(),
    Achievement.find({ userId }).sort({ earnedAt: -1 }).limit(3).lean(),
    Task.countDocuments({ userId, status: 'completed', updatedAt: { $gte: new Date(today) } }),
  ])

  const totalFocusHours = Math.round((focusSessions[0]?.totalMinutes ?? 0) / 60)
  const completedHabits = todayHabitLogs.filter((l) => l.completed).length

  const stats = [
    { label: 'Tasks done today', value: completedTasksToday, icon: CheckSquare, color: 'text-green-600' },
    { label: 'Active goals', value: activeGoals.length, icon: Target, color: 'text-blue-600' },
    { label: 'Total focus hours', value: totalFocusHours, icon: Clock, color: 'text-purple-600' },
    { label: 'Achievements earned', value: achievements.length, icon: Trophy, color: 'text-amber-600' },
  ]

  const priorityColor: Record<string, string> = {
    urgent: 'destructive',
    high: 'secondary',
    medium: 'outline',
    low: 'outline',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Good {getGreeting()}, {session!.user!.name?.split(' ')[0]}</h1>
        <p className="text-muted-foreground">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="mt-1 text-3xl font-bold">{s.value}</p>
              </div>
              <s.icon className={`h-8 w-8 ${s.color} opacity-80`} />
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's tasks */}
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <CheckSquare className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Today&apos;s Tasks</h2>
          </div>
          {todayTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No pending tasks. Great work!</p>
          ) : (
            <ul className="space-y-2">
              {todayTasks.map((task) => (
                <li key={String(task._id)} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <span className="text-sm font-medium truncate">{task.title}</span>
                  <Badge variant={priorityColor[task.priority] as 'destructive' | 'secondary' | 'outline'} className="ml-2 shrink-0 capitalize text-xs">
                    {task.priority}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Active goals */}
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Active Goals</h2>
          </div>
          {activeGoals.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active goals yet. Create your first goal!</p>
          ) : (
            <ul className="space-y-4">
              {activeGoals.map((goal) => (
                <li key={String(goal._id)}>
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-sm font-medium truncate">{goal.title}</span>
                    <span className="ml-2 shrink-0 text-xs text-muted-foreground">{goal.progressPercent}%</span>
                  </div>
                  <Progress value={goal.progressPercent} className="h-1.5" />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Habits today */}
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Today&apos;s Habits</h2>
            <Badge variant="secondary" className="ml-auto">
              {completedHabits}/{habits.length}
            </Badge>
          </div>
          {habits.length === 0 ? (
            <p className="text-sm text-muted-foreground">No habits configured yet.</p>
          ) : (
            <ul className="space-y-2">
              {habits.map((habit) => {
                const log = todayHabitLogs.find((l) => String(l.habitId) === String(habit._id))
                return (
                  <li key={String(habit._id)} className="flex items-center gap-3">
                    <div
                      className={`h-4 w-4 rounded-full border-2 shrink-0 ${log?.completed ? 'border-green-500 bg-green-500' : 'border-border'}`}
                    />
                    <span className="text-sm">{habit.title}</span>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        {/* Recent achievements */}
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Recent Achievements</h2>
          </div>
          {achievements.length === 0 ? (
            <p className="text-sm text-muted-foreground">Complete goals and habits to earn achievements!</p>
          ) : (
            <ul className="space-y-2">
              {achievements.map((a) => (
                <li key={String(a._id)} className="flex items-center gap-3 rounded-lg border border-border p-3">
                  <Trophy className="h-4 w-4 text-amber-500 shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{a.title}</p>
                    <p className="text-xs text-muted-foreground">{a.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* AI Coach */}
      <AICoachPanel />
    </div>
  )
}

function getGreeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 18) return 'afternoon'
  return 'evening'
}
