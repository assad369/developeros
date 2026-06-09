'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { ProductivityTrendChart } from '@/components/analytics/ProductivityTrendChart'
import { TimeDistributionChart } from '@/components/analytics/TimeDistributionChart'
import { SkillGrowthChart } from '@/components/analytics/SkillGrowthChart'
import { HabitStreakChart } from '@/components/analytics/HabitStreakChart'
import { GoalProgressChart } from '@/components/analytics/GoalProgressChart'
import { Clock, CheckSquare, Flame, TrendingUp, BarChart2, BookOpen, Briefcase } from 'lucide-react'

interface AnalyticsData {
  taskCompletionByDay: { _id: string; count: number }[]
  focusByCategory: { _id: string; totalMinutes: number }[]
  goals: { name: string; progress: number; status: string }[]
  skills: { name: string; rating: number; hours: number }[]
  habitCompletionRates: { name: string; completed: number; total: number; rate: number }[]
  learningHours: { _id: string; totalMinutes: number }[]
  jobStats: { _id: string; count: number }[]
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType
  label: string
  value: string | number
  sub?: string
  color: string
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold">{value}</p>
          {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
        </div>
        <div className={`rounded-lg p-2 ${color}`}>
          <Icon className="h-4 w-4 text-white" />
        </div>
      </div>
    </Card>
  )
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="p-5">
      <h3 className="mb-4 text-sm font-semibold text-muted-foreground uppercase tracking-wide">{title}</h3>
      {children}
    </Card>
  )
}

function SkeletonCard() {
  return <Card className="h-28 animate-pulse bg-muted" />
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/analytics?days=30')
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const totalFocusHours = data
    ? Math.round(data.focusByCategory.reduce((s, d) => s + d.totalMinutes, 0) / 60)
    : 0
  const totalTasksCompleted = data
    ? data.taskCompletionByDay.reduce((s, d) => s + d.count, 0)
    : 0
  const avgHabitRate = data && data.habitCompletionRates.length > 0
    ? Math.round(data.habitCompletionRates.reduce((s, h) => s + h.rate, 0) / data.habitCompletionRates.length)
    : 0
  const totalLearningHours = data
    ? Math.round(data.learningHours.reduce((s, d) => s + d.totalMinutes, 0) / 60)
    : 0
  const totalJobApps = data
    ? data.jobStats.reduce((s, j) => s + j.count, 0)
    : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">Your productivity insights for the last 30 days</p>
      </div>

      {/* Stat cards */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={Clock}
            label="Focus hours"
            value={totalFocusHours}
            sub="Total deep work"
            color="bg-indigo-500"
          />
          <StatCard
            icon={CheckSquare}
            label="Tasks completed"
            value={totalTasksCompleted}
            sub="In the last 30 days"
            color="bg-emerald-500"
          />
          <StatCard
            icon={Flame}
            label="Avg habit rate"
            value={`${avgHabitRate}%`}
            sub={`${data?.habitCompletionRates.length ?? 0} habits tracked`}
            color="bg-amber-500"
          />
          <StatCard
            icon={BookOpen}
            label="Learning hours"
            value={totalLearningHours}
            sub="Total study time"
            color="bg-purple-500"
          />
        </div>
      )}

      {/* Productivity trend (full width) */}
      {loading ? (
        <Card className="h-72 animate-pulse bg-muted" />
      ) : (
        <ChartCard title="Productivity Trend — Tasks Completed Daily">
          <ProductivityTrendChart data={data?.taskCompletionByDay ?? []} />
        </ChartCard>
      )}

      {/* Row 2: Focus + Skills */}
      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="h-64 animate-pulse bg-muted" />
          <Card className="h-64 animate-pulse bg-muted" />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="Focus Time by Category">
            <TimeDistributionChart data={data?.focusByCategory ?? []} />
          </ChartCard>
          <ChartCard title="Skill Ratings Radar">
            <SkillGrowthChart data={data?.skills ?? []} />
          </ChartCard>
        </div>
      )}

      {/* Row 3: Habits + Goals */}
      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="h-64 animate-pulse bg-muted" />
          <Card className="h-64 animate-pulse bg-muted" />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="Habit Completion Rates">
            <HabitStreakChart data={data?.habitCompletionRates ?? []} />
          </ChartCard>
          <ChartCard title="Goal Progress">
            <GoalProgressChart data={data?.goals ?? []} />
          </ChartCard>
        </div>
      )}

      {/* Job application summary */}
      {!loading && data && data.jobStats.length > 0 && (
        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
            <Briefcase className="h-4 w-4" /> Job Application Pipeline
          </h3>
          <div className="flex flex-wrap gap-3">
            {data.jobStats.map((s) => (
              <div key={s._id} className="rounded-lg border px-4 py-3 text-center">
                <p className="text-xl font-bold">{s.count}</p>
                <p className="text-xs capitalize text-muted-foreground">{s._id.replace(/_/g, ' ')}</p>
              </div>
            ))}
            <div className="rounded-lg border bg-muted/50 px-4 py-3 text-center">
              <p className="text-xl font-bold">{totalJobApps}</p>
              <p className="text-xs text-muted-foreground">Total applications</p>
            </div>
          </div>
        </Card>
      )}

      {/* Top skills by hours */}
      {!loading && data && data.skills.length > 0 && (
        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
            <TrendingUp className="h-4 w-4" /> Top Skills by Learning Hours
          </h3>
          <div className="space-y-3">
            {data.skills.slice(0, 5).map((s) => (
              <div key={s.name} className="flex items-center gap-3">
                <span className="w-28 shrink-0 truncate text-sm font-medium">{s.name}</span>
                <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all"
                    style={{ width: `${(s.rating / 10) * 100}%` }}
                  />
                </div>
                <span className="w-16 shrink-0 text-right text-xs text-muted-foreground">
                  {s.hours}h · {s.rating}/10
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
