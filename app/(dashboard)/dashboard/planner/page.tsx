import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { Task } from '@/models/Task'
import { Goal } from '@/models/Goal'
import { LearningEntry } from '@/models/LearningEntry'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CalendarDays, CheckSquare, Target, BookOpen, Clock } from 'lucide-react'
import { format, addDays, startOfTomorrow } from 'date-fns'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Daily Planner' }

export default async function PlannerPage() {
  const session = await auth()
  const userId = session!.user!.id

  await connectDB()

  const tomorrow = startOfTomorrow()
  const today = format(new Date(), 'yyyy-MM-dd')
  const tomorrowStr = format(tomorrow, 'yyyy-MM-dd')

  const [todayTasks, overdueTasks, upcomingTasks, activeGoals, todayLearning] = await Promise.all([
    Task.find({ userId, status: { $ne: 'completed' }, dueDate: { $gte: new Date(today), $lt: tomorrow } }).sort({ scheduledStart: 1, priority: -1 }).lean(),
    Task.find({ userId, status: { $ne: 'completed' }, dueDate: { $lt: new Date(today) } }).sort({ dueDate: 1 }).limit(5).lean(),
    Task.find({ userId, status: 'todo', dueDate: { $gte: tomorrow, $lt: addDays(tomorrow, 7) } }).sort({ dueDate: 1, priority: -1 }).limit(8).lean(),
    Goal.find({ userId, status: { $in: ['not_started', 'in_progress'] } }).sort({ priority: -1 }).limit(3).lean(),
    LearningEntry.find({ userId, date: { $gte: new Date(today), $lt: tomorrow } }).lean(),
  ])

  const priorityColors: Record<string, string> = {
    urgent: 'bg-destructive/10 text-destructive',
    high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    medium: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    low: 'bg-muted text-muted-foreground',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Daily Planner</h1>
        <p className="text-muted-foreground">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today */}
        <div className="space-y-4">
          <h2 className="flex items-center gap-2 font-semibold">
            <CalendarDays className="h-4 w-4 text-primary" />
            Today — {format(new Date(), 'MMM d')}
          </h2>

          {overdueTasks.length > 0 && (
            <Card className="border-destructive/50 p-4">
              <p className="mb-2 text-sm font-medium text-destructive">Overdue ({overdueTasks.length})</p>
              <ul className="space-y-1">
                {overdueTasks.map((t) => (
                  <li key={String(t._id)} className="flex items-center gap-2 text-sm">
                    <CheckSquare className="h-3.5 w-3.5 text-destructive shrink-0" />
                    <span className="truncate">{t.title}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card className="p-4">
            <p className="mb-3 text-sm font-medium text-muted-foreground">Due today ({todayTasks.length})</p>
            {todayTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tasks due today.</p>
            ) : (
              <ul className="space-y-2">
                {todayTasks.map((t) => (
                  <li key={String(t._id)} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckSquare className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <div className="min-w-0">
                        <span className="text-sm truncate block">{t.title}</span>
                        {t.scheduledStart && (
                          <span className="flex items-center gap-0.5 text-xs text-primary">
                            <Clock className="h-3 w-3" />
                            {format(new Date(t.scheduledStart), 'h:mm a')}
                            {t.scheduledEnd && ` – ${format(new Date(t.scheduledEnd), 'h:mm a')}`}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium capitalize ${priorityColors[t.priority]}`}>
                      {t.priority}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {todayLearning.length > 0 && (
            <Card className="p-4">
              <p className="mb-3 text-sm font-medium text-muted-foreground flex items-center gap-2">
                <BookOpen className="h-3.5 w-3.5" /> Learned today
              </p>
              <ul className="space-y-1">
                {todayLearning.map((l) => (
                  <li key={String(l._id)} className="flex items-center gap-2 text-sm">
                    <span className="truncate">{l.topic}</span>
                    <span className="text-xs text-muted-foreground shrink-0">{l.durationMinutes}m</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        {/* Tomorrow & Goals */}
        <div className="space-y-4">
          <h2 className="flex items-center gap-2 font-semibold">
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
            Tomorrow — {format(tomorrow, 'MMM d')}
          </h2>

          <Card className="p-4">
            <p className="mb-3 text-sm font-medium text-muted-foreground">Upcoming tasks</p>
            {upcomingTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tasks planned for tomorrow. Great opportunity to add some!</p>
            ) : (
              <ul className="space-y-2">
                {upcomingTasks.map((t) => (
                  <li key={String(t._id)} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm truncate">{t.title}</p>
                        {t.dueDate && <p className="text-xs text-muted-foreground">{format(new Date(t.dueDate), 'MMM d')}</p>}
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium capitalize ${priorityColors[t.priority]}`}>
                      {t.priority}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-4">
            <p className="mb-3 text-sm font-medium flex items-center gap-2">
              <Target className="h-3.5 w-3.5 text-primary" /> Active goals
            </p>
            {activeGoals.length === 0 ? (
              <p className="text-sm text-muted-foreground">No active goals. Create goals to give direction to your work.</p>
            ) : (
              <ul className="space-y-2">
                {activeGoals.map((g) => (
                  <li key={String(g._id)} className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium truncate">{g.title}</span>
                    <Badge variant="outline" className="text-xs shrink-0">{g.progressPercent}%</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
