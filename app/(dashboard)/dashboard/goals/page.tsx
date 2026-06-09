'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Target, Pencil, Trash2, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { goalSchema, type GoalInput } from '@/lib/validations/goal'

interface Goal {
  _id: string
  title: string
  description?: string
  priority: string
  status: string
  progressPercent: number
  targetDate?: string
}

const priorityColors: Record<string, string> = {
  critical: 'destructive',
  high: 'secondary',
  medium: 'outline',
  low: 'outline',
}

const statusColors: Record<string, string> = {
  completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  in_progress: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  not_started: 'bg-muted text-muted-foreground',
  paused: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
}

function GoalForm({ goal, onSuccess }: { goal?: Goal; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const form = useForm<GoalInput>({
    resolver: zodResolver(goalSchema),
    defaultValues: goal
      ? { title: goal.title, description: goal.description ?? '', priority: goal.priority as GoalInput['priority'], status: goal.status as GoalInput['status'], progressPercent: goal.progressPercent, targetDate: goal.targetDate ?? '' }
      : { title: '', description: '', priority: 'medium', status: 'not_started', progressPercent: 0, targetDate: '' },
  })

  async function onSubmit(data: GoalInput) {
    setLoading(true)
    try {
      const res = await fetch(goal ? `/api/goals/${goal._id}` : '/api/goals', {
        method: goal ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error()
      toast.success(goal ? 'Goal updated' : 'Goal created')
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
          <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="Get a remote developer job" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea placeholder="Describe your goal..." rows={3} {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="priority" render={({ field }) => (
            <FormItem><FormLabel>Priority</FormLabel><Select value={field.value} onValueChange={field.onChange}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="low">Low</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="critical">Critical</SelectItem></SelectContent></Select><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="status" render={({ field }) => (
            <FormItem><FormLabel>Status</FormLabel><Select value={field.value} onValueChange={field.onChange}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="not_started">Not started</SelectItem><SelectItem value="in_progress">In progress</SelectItem><SelectItem value="paused">Paused</SelectItem><SelectItem value="completed">Completed</SelectItem></SelectContent></Select><FormMessage /></FormItem>
          )} />
        </div>
        <FormField control={form.control} name="targetDate" render={({ field }) => (
          <FormItem><FormLabel>Target date (optional)</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {goal ? 'Update goal' : 'Create goal'}
        </Button>
      </form>
    </Form>
  )
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editGoal, setEditGoal] = useState<Goal | undefined>()

  async function fetchGoals() {
    const res = await fetch('/api/goals')
    const data = await res.json()
    setGoals(data)
    setLoading(false)
  }

  useEffect(() => { fetchGoals() }, [])

  async function deleteGoal(id: string) {
    if (!confirm('Delete this goal and all its milestones, projects, and tasks?')) return
    await fetch(`/api/goals/${id}`, { method: 'DELETE' })
    toast.success('Goal deleted')
    fetchGoals()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Goals</h1>
          <p className="text-muted-foreground">Track your long-term objectives</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditGoal(undefined) }}>
          <DialogTrigger render={<Button size="sm" />}>
              <Plus className="mr-2 h-4 w-4" />New goal
            </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editGoal ? 'Edit goal' : 'Create a new goal'}</DialogTitle></DialogHeader>
            <GoalForm goal={editGoal} onSuccess={() => { setOpen(false); setEditGoal(undefined); fetchGoals() }} />
          </DialogContent>
        </Dialog>
      </div>

      {loading && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3].map(i => <Card key={i} className="h-40 animate-pulse bg-muted" />)}</div>}

      {!loading && goals.length === 0 && (
        <Card className="p-12 text-center">
          <Target className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 font-semibold">No goals yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">Create your first goal to start tracking your progress.</p>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {goals.map((goal) => (
          <Card key={goal._id} className="p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <Link href={`/dashboard/goals/${goal._id}`} className="font-semibold hover:underline line-clamp-2 flex-1">
                {goal.title}
              </Link>
              <div className="flex gap-1 shrink-0">
                <Button variant="ghost" size="icon-xs" onClick={() => { setEditGoal(goal); setOpen(true) }}>
                  <Pencil className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="icon-xs" onClick={() => deleteGoal(goal._id)}>
                  <Trash2 className="h-3 w-3 text-destructive" />
                </Button>
              </div>
            </div>

            {goal.description && <p className="text-sm text-muted-foreground line-clamp-2">{goal.description}</p>}

            <div className="flex items-center gap-2">
              <Badge variant={priorityColors[goal.priority] as 'destructive' | 'secondary' | 'outline'} className="capitalize text-xs">
                {goal.priority}
              </Badge>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColors[goal.status]}`}>
                {goal.status.replace('_', ' ')}
              </span>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                <span>Progress</span>
                <span>{goal.progressPercent}%</span>
              </div>
              <Progress value={goal.progressPercent} className="h-2" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
