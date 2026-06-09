'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Plus, Activity, Flame, Loader2 } from 'lucide-react'
import { habitSchema, type HabitInput } from '@/lib/validations/habit'
import { format, subDays } from 'date-fns'

interface Habit {
  _id: string
  title: string
  description?: string
  frequency: string
  color: string
}

interface HabitLog {
  habitId: string
  date: string
  completed: boolean
}

function HabitForm({ onSuccess }: { onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const form = useForm<HabitInput>({
    resolver: zodResolver(habitSchema),
    defaultValues: { title: '', frequency: 'daily', targetCount: 1, color: '#6366f1' },
  })

  async function onSubmit(data: HabitInput) {
    setLoading(true)
    try {
      const res = await fetch('/api/habits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error()
      toast.success('Habit created!')
      onSuccess()
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="title" render={({ field }) => (
          <FormItem><FormLabel>Habit</FormLabel><FormControl><Input placeholder="Code 2 hours daily" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem><FormLabel>Description (optional)</FormLabel><FormControl><Input placeholder="Why this habit matters..." {...field} /></FormControl></FormItem>
        )} />
        <FormField control={form.control} name="color" render={({ field }) => (
          <FormItem><FormLabel>Color</FormLabel><FormControl><Input type="color" className="h-10 w-full cursor-pointer p-1" {...field} /></FormControl></FormItem>
        )} />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Create habit
        </Button>
      </form>
    </Form>
  )
}

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([])
  const [logs, setLogs] = useState<HabitLog[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const today = format(new Date(), 'yyyy-MM-dd')

  // Last 7 days for heatmap
  const last7Days = Array.from({ length: 7 }, (_, i) => format(subDays(new Date(), 6 - i), 'yyyy-MM-dd'))

  async function fetchData() {
    const [habitsRes, logsRes] = await Promise.all([
      fetch('/api/habits'),
      fetch(`/api/habits/all/log?start=${last7Days[0]}&end=${today}`).catch(() => null),
    ])
    setHabits(await habitsRes.json())
    setLoading(false)
  }

  useEffect(() => { fetchData() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function toggleHabit(habitId: string, completed: boolean) {
    const res = await fetch(`/api/habits/${habitId}/log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: today, completed }),
    })
    const data = await res.json()

    // Update local log state
    setLogs((prev) => {
      const existing = prev.findIndex((l) => l.habitId === habitId && l.date === today)
      if (existing >= 0) {
        const updated = [...prev]
        updated[existing] = data.log
        return updated
      }
      return [...prev, data.log]
    })

    if (data.newAchievements?.length > 0) {
      data.newAchievements.forEach((a: { title: string }) => toast.success(`Achievement unlocked: ${a.title}!`))
    }
  }

  function isCompleted(habitId: string, date: string = today) {
    return logs.some((l) => l.habitId === habitId && l.date === date && l.completed)
  }

  function getStreak(habitId: string): number {
    let streak = 0
    for (let i = 0; i < 30; i++) {
      const d = format(subDays(new Date(), i), 'yyyy-MM-dd')
      if (isCompleted(habitId, d)) streak++
      else break
    }
    return streak
  }

  const completedToday = habits.filter((h) => isCompleted(h._id)).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Habits</h1>
          <p className="text-muted-foreground">Build consistency one day at a time</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button size="sm" />}>
              <Plus className="mr-2 h-4 w-4" />New habit
            </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create a new habit</DialogTitle></DialogHeader>
            <HabitForm onSuccess={() => { setOpen(false); fetchData() }} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Today overview */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            <span className="font-semibold">Today&apos;s Progress</span>
          </div>
          <Badge variant="secondary">{completedToday}/{habits.length} done</Badge>
        </div>
        {habits.length > 0 && (
          <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${habits.length > 0 ? (completedToday / habits.length) * 100 : 0}%` }}
            />
          </div>
        )}
      </Card>

      {loading && <div className="space-y-3">{[1,2,3].map(i => <Card key={i} className="h-20 animate-pulse bg-muted" />)}</div>}

      {!loading && habits.length === 0 && (
        <Card className="p-12 text-center">
          <Flame className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 font-semibold">No habits yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">Create your first habit to start building consistency.</p>
        </Card>
      )}

      <div className="space-y-3">
        {habits.map((habit) => {
          const streak = getStreak(habit._id)
          const completed = isCompleted(habit._id)

          return (
            <Card key={habit._id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={completed}
                    onCheckedChange={(checked) => toggleHabit(habit._id, !!checked)}
                    className="h-5 w-5"
                  />
                  <div>
                    <p className={`font-medium ${completed ? 'line-through text-muted-foreground' : ''}`}>
                      {habit.title}
                    </p>
                    {habit.description && <p className="text-xs text-muted-foreground">{habit.description}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {streak > 0 && (
                    <div className="flex items-center gap-1 text-amber-500">
                      <Flame className="h-4 w-4" />
                      <span className="text-sm font-bold">{streak}</span>
                    </div>
                  )}
                  {/* 7-day mini heatmap */}
                  <div className="flex gap-0.5">
                    {last7Days.map((d) => (
                      <div
                        key={d}
                        className="h-3 w-3 rounded-sm"
                        style={{ backgroundColor: isCompleted(habit._id, d) ? habit.color : undefined }}
                        title={d}
                        {...(!isCompleted(habit._id, d) && { className: 'h-3 w-3 rounded-sm bg-muted' })}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
