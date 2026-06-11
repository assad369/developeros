'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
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
import { Checkbox } from '@/components/ui/checkbox'
import {
  ChevronRight, Target, Flag, FolderOpen, CheckSquare, Plus, Pencil, Trash2,
  Loader2, Play, Square, Pause, ChevronDown, ChevronUp, Clock, Tag, CalendarClock,
} from 'lucide-react'
import { format } from 'date-fns'
import Link from 'next/link'

// Convert an ISO date string to the `YYYY-MM-DDTHH:mm` format a datetime-local input expects.
const toLocalDateTime = (iso?: string) => {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : format(d, "yyyy-MM-dd'T'HH:mm")
}

// Format a scheduled time block for display, e.g. "Jun 11, 2:00 PM – 3:30 PM".
const formatTimeBlock = (start?: string, end?: string) => {
  if (!start) return null
  const s = new Date(start)
  if (Number.isNaN(s.getTime())) return null
  const startLabel = format(s, 'MMM d, h:mm a')
  if (!end) return startLabel
  const e = new Date(end)
  if (Number.isNaN(e.getTime())) return startLabel
  const sameDay = s.toDateString() === e.toDateString()
  return `${startLabel} – ${format(e, sameDay ? 'h:mm a' : 'MMM d, h:mm a')}`
}
import { milestoneSchema, projectSchema, type MilestoneInput, type ProjectInput } from '@/lib/validations/goal'
import { taskSchema, type TaskInput } from '@/lib/validations/task'

interface Goal {
  _id: string
  title: string
  description?: string
  priority: string
  status: string
  progressPercent: number
  targetDate?: string
}

interface Milestone {
  _id: string
  goalId: string
  title: string
  description?: string
  status: string
  order: number
  targetDate?: string
}

interface Project {
  _id: string
  milestoneId: string
  goalId: string
  title: string
  description?: string
  status: string
  progressPercent: number
  githubUrl?: string
  liveUrl?: string
}

interface Subtask {
  title: string
  completed: boolean
}

interface Task {
  _id: string
  projectId?: string
  title: string
  description?: string
  priority: string
  status: string
  tags: string[]
  estimatedMinutes?: number
  actualMinutes: number
  dueDate?: string
  scheduledStart?: string
  scheduledEnd?: string
  timerRunning: boolean
  timerStartedAt?: string
  subtasks: Subtask[]
  notes?: string
}

const statusColors: Record<string, string> = {
  completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  in_progress: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  not_started: 'bg-muted text-muted-foreground',
  paused: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  planning: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
}

const priorityColors: Record<string, string> = {
  urgent: 'destructive',
  high: 'secondary',
  medium: 'outline',
  low: 'outline',
}

// ── Milestone Form ────────────────────────────────────────────────────────────
function MilestoneForm({ goalId, milestone, onSuccess }: { goalId: string; milestone?: Milestone; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const form = useForm<MilestoneInput>({
    resolver: zodResolver(milestoneSchema),
    defaultValues: milestone
      ? { goalId, title: milestone.title, description: milestone.description ?? '', status: milestone.status as MilestoneInput['status'], order: milestone.order, targetDate: milestone.targetDate ?? '' }
      : { goalId, title: '', description: '', status: 'not_started', order: 0, targetDate: '' },
  })

  async function onSubmit(data: MilestoneInput) {
    setLoading(true)
    try {
      const url = milestone ? `/api/milestones/${milestone._id}` : '/api/milestones'
      const res = await fetch(url, {
        method: milestone ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error()
      toast.success(milestone ? 'Milestone updated' : 'Milestone created')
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
          <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="e.g. Build Portfolio" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem><FormLabel>Description (optional)</FormLabel><FormControl><Textarea rows={2} {...field} /></FormControl></FormItem>
        )} />
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="status" render={({ field }) => (
            <FormItem><FormLabel>Status</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="not_started">Not started</SelectItem>
                  <SelectItem value="in_progress">In progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>
          )} />
          <FormField control={form.control} name="targetDate" render={({ field }) => (
            <FormItem><FormLabel>Target date</FormLabel><FormControl><Input type="date" {...field} /></FormControl></FormItem>
          )} />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {milestone ? 'Update milestone' : 'Create milestone'}
        </Button>
      </form>
    </Form>
  )
}

// ── Project Form ──────────────────────────────────────────────────────────────
function ProjectForm({ milestoneId, goalId, project, onSuccess }: { milestoneId: string; goalId: string; project?: Project; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const form = useForm<ProjectInput>({
    resolver: zodResolver(projectSchema),
    defaultValues: project
      ? { milestoneId, goalId, title: project.title, description: project.description ?? '', status: project.status as ProjectInput['status'], progressPercent: project.progressPercent, githubUrl: project.githubUrl ?? '', liveUrl: project.liveUrl ?? '' }
      : { milestoneId, goalId, title: '', description: '', status: 'planning', progressPercent: 0, githubUrl: '', liveUrl: '' },
  })

  async function onSubmit(data: ProjectInput) {
    setLoading(true)
    try {
      const url = project ? `/api/projects/${project._id}` : '/api/projects'
      const res = await fetch(url, {
        method: project ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error()
      toast.success(project ? 'Project updated' : 'Project created')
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
          <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="e.g. School Management SaaS" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem><FormLabel>Description (optional)</FormLabel><FormControl><Textarea rows={2} {...field} /></FormControl></FormItem>
        )} />
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="status" render={({ field }) => (
            <FormItem><FormLabel>Status</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="planning">Planning</SelectItem>
                  <SelectItem value="in_progress">In progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="paused">Paused</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>
          )} />
          <FormField control={form.control} name="progressPercent" render={({ field }) => (
            <FormItem><FormLabel>Progress %</FormLabel><FormControl><Input type="number" min={0} max={100} {...field} onChange={(e) => field.onChange(Number(e.target.value))} /></FormControl></FormItem>
          )} />
        </div>
        <FormField control={form.control} name="githubUrl" render={({ field }) => (
          <FormItem><FormLabel>GitHub URL (optional)</FormLabel><FormControl><Input placeholder="https://github.com/..." {...field} /></FormControl></FormItem>
        )} />
        <FormField control={form.control} name="liveUrl" render={({ field }) => (
          <FormItem><FormLabel>Live URL (optional)</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl></FormItem>
        )} />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {project ? 'Update project' : 'Create project'}
        </Button>
      </form>
    </Form>
  )
}

// ── Task Form ─────────────────────────────────────────────────────────────────
function TaskForm({ projectId, task, onSuccess }: { projectId: string; task?: Task; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const [tagsInput, setTagsInput] = useState(task?.tags.join(', ') ?? '')
  const [subtasksInput, setSubtasksInput] = useState(task?.subtasks.map((s) => s.title).join('\n') ?? '')

  const form = useForm<TaskInput>({
    resolver: zodResolver(taskSchema),
    defaultValues: task
      ? { projectId, title: task.title, description: task.description ?? '', priority: task.priority as TaskInput['priority'], status: task.status as TaskInput['status'], dueDate: task.dueDate ?? '', scheduledStart: toLocalDateTime(task.scheduledStart), scheduledEnd: toLocalDateTime(task.scheduledEnd), estimatedMinutes: task.estimatedMinutes, notes: task.notes ?? '', tags: task.tags, subtasks: task.subtasks }
      : { projectId, title: '', description: '', priority: 'medium', status: 'todo', dueDate: '', scheduledStart: '', scheduledEnd: '', tags: [], subtasks: [] },
  })

  async function onSubmit(data: TaskInput) {
    if (data.scheduledStart && data.scheduledEnd && new Date(data.scheduledEnd) <= new Date(data.scheduledStart)) {
      form.setError('scheduledEnd', { message: 'End time must be after the start time' })
      return
    }
    setLoading(true)
    const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean)
    const subtasks = subtasksInput.split('\n').map((t) => t.trim()).filter(Boolean).map((title) => ({ title, completed: false }))
    try {
      const url = task ? `/api/tasks/${task._id}` : '/api/tasks'
      const res = await fetch(url, {
        method: task ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, tags, subtasks }),
      })
      if (!res.ok) throw new Error()
      toast.success(task ? 'Task updated' : 'Task created')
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
          <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="e.g. Create Authentication Flow" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea rows={2} placeholder="Optional details..." {...field} /></FormControl></FormItem>
        )} />
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="priority" render={({ field }) => (
            <FormItem><FormLabel>Priority</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>
          )} />
          <FormField control={form.control} name="status" render={({ field }) => (
            <FormItem><FormLabel>Status</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>
          )} />
          <FormField control={form.control} name="dueDate" render={({ field }) => (
            <FormItem><FormLabel>Due date</FormLabel><FormControl><Input type="date" {...field} /></FormControl></FormItem>
          )} />
          <FormField control={form.control} name="estimatedMinutes" render={({ field }) => (
            <FormItem><FormLabel>Estimated (min)</FormLabel><FormControl><Input type="number" min={1} placeholder="60" {...field} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} /></FormControl></FormItem>
          )} />
          <FormField control={form.control} name="scheduledStart" render={({ field }) => (
            <FormItem><FormLabel>Block start</FormLabel><FormControl><Input type="datetime-local" {...field} /></FormControl></FormItem>
          )} />
          <FormField control={form.control} name="scheduledEnd" render={({ field }) => (
            <FormItem><FormLabel>Block end</FormLabel><FormControl><Input type="datetime-local" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Tags (comma separated)</label>
          <Input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder="flutter, firebase, ui" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Subtasks (one per line)</label>
          <Textarea rows={3} value={subtasksInput} onChange={(e) => setSubtasksInput(e.target.value)} placeholder="Setup project structure&#10;Create auth screens&#10;Add state management" />
        </div>
        <FormField control={form.control} name="notes" render={({ field }) => (
          <FormItem><FormLabel>Notes</FormLabel><FormControl><Textarea rows={2} placeholder="Additional notes..." {...field} /></FormControl></FormItem>
        )} />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {task ? 'Update task' : 'Create task'}
        </Button>
      </form>
    </Form>
  )
}

// ── Task Card ─────────────────────────────────────────────────────────────────
function TaskCard({ task, onUpdate }: { task: Task; onUpdate: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const [timerLoading, setTimerLoading] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (!task.timerRunning || !task.timerStartedAt) { setElapsed(0); return }
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - new Date(task.timerStartedAt!).getTime()) / 60000))
    }, 10000)
    setElapsed(Math.floor((Date.now() - new Date(task.timerStartedAt).getTime()) / 60000))
    return () => clearInterval(interval)
  }, [task.timerRunning, task.timerStartedAt])

  async function toggleTimer(action: 'start' | 'stop' | 'pause') {
    setTimerLoading(true)
    try {
      await fetch(`/api/tasks/${task._id}/timer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      if (action === 'start') {
        await fetch(`/api/tasks/${task._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'in_progress' }) })
      }
      onUpdate()
    } finally {
      setTimerLoading(false)
    }
  }

  async function toggleSubtask(idx: number, completed: boolean) {
    const subtasks = task.subtasks.map((s, i) => i === idx ? { ...s, completed } : s)
    await fetch(`/api/tasks/${task._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subtasks }),
    })
    onUpdate()
  }

  async function markDone() {
    if (task.timerRunning) await toggleTimer('stop')
    await fetch(`/api/tasks/${task._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'completed' }) })
    toast.success('Task completed!')
    onUpdate()
  }

  async function deleteTask() {
    if (!confirm('Delete this task?')) return
    await fetch(`/api/tasks/${task._id}`, { method: 'DELETE' })
    toast.success('Task deleted')
    onUpdate()
  }

  const completedSubtasks = task.subtasks.filter((s) => s.completed).length
  const totalTime = task.actualMinutes + (task.timerRunning ? elapsed : 0)
  const timeBlock = formatTimeBlock(task.scheduledStart, task.scheduledEnd)

  return (
    <div className="rounded-lg border border-border bg-card p-3 space-y-2">
      <div className="flex items-start gap-2">
        <Checkbox
          checked={task.status === 'completed'}
          onCheckedChange={(v) => {
            if (v) markDone()
            else fetch(`/api/tasks/${task._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'todo' }) }).then(onUpdate)
          }}
          className="mt-0.5"
        />
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium leading-snug ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
            {task.title}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 mt-1">
            <Badge variant={priorityColors[task.priority] as 'destructive' | 'secondary' | 'outline'} className="capitalize text-xs h-4">
              {task.priority}
            </Badge>
            {totalTime > 0 && (
              <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />{totalTime}m {task.timerRunning && <span className="text-green-500 animate-pulse">●</span>}
              </span>
            )}
            {task.dueDate && (
              <span className="text-xs text-muted-foreground">Due {new Date(task.dueDate).toLocaleDateString()}</span>
            )}
            {timeBlock && (
              <span className="flex items-center gap-0.5 text-xs text-primary">
                <CalendarClock className="h-3 w-3" />{timeBlock}
              </span>
            )}
            {task.tags.length > 0 && (
              <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                <Tag className="h-2.5 w-2.5" />{task.tags.slice(0, 2).join(', ')}
              </span>
            )}
          </div>
          {task.subtasks.length > 0 && (
            <p className="text-xs text-muted-foreground mt-1">{completedSubtasks}/{task.subtasks.length} subtasks</p>
          )}
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          {task.status !== 'completed' && !task.timerRunning && (
            <Button variant="ghost" size="icon-xs" onClick={() => toggleTimer('start')} disabled={timerLoading} title="Start timer">
              <Play className="h-3 w-3 text-green-600" />
            </Button>
          )}
          {task.timerRunning && (
            <>
              <Button variant="ghost" size="icon-xs" onClick={() => toggleTimer('stop')} disabled={timerLoading} title="Stop timer">
                <Square className="h-3 w-3 text-destructive" />
              </Button>
              <Button variant="ghost" size="icon-xs" onClick={() => toggleTimer('pause')} disabled={timerLoading} title="Pause timer">
                <Pause className="h-3 w-3 text-amber-500" />
              </Button>
            </>
          )}
          {task.subtasks.length > 0 && (
            <Button variant="ghost" size="icon-xs" onClick={() => setExpanded(!expanded)}>
              {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </Button>
          )}
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger render={<Button variant="ghost" size="icon-xs" />}>
              <Pencil className="h-3 w-3" />
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Edit task</DialogTitle></DialogHeader>
              <TaskForm projectId={task.projectId ?? ''} task={task} onSuccess={() => { setEditOpen(false); onUpdate() }} />
            </DialogContent>
          </Dialog>
          <Button variant="ghost" size="icon-xs" onClick={deleteTask}>
            <Trash2 className="h-3 w-3 text-destructive" />
          </Button>
        </div>
      </div>

      {expanded && task.subtasks.length > 0 && (
        <div className="ml-6 space-y-1.5 border-t pt-2">
          {task.subtasks.map((subtask, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <Checkbox
                checked={subtask.completed}
                onCheckedChange={(v) => toggleSubtask(idx, !!v)}
              />
              <span className={`text-xs ${subtask.completed ? 'line-through text-muted-foreground' : ''}`}>
                {subtask.title}
              </span>
            </div>
          ))}
        </div>
      )}
      {task.notes && (
        <p className="text-xs text-muted-foreground ml-6 italic line-clamp-2">{task.notes}</p>
      )}
    </div>
  )
}

// ── Project Card ──────────────────────────────────────────────────────────────
function ProjectCard({ project, onUpdate }: { project: Project; onUpdate: () => void }) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loadingTasks, setLoadingTasks] = useState(true)
  const [expanded, setExpanded] = useState(true)
  const [addTaskOpen, setAddTaskOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)

  const fetchTasks = useCallback(async () => {
    const res = await fetch(`/api/tasks?projectId=${project._id}`)
    setTasks(await res.json())
    setLoadingTasks(false)
  }, [project._id])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  async function deleteProject() {
    if (!confirm('Delete this project and all its tasks?')) return
    await fetch(`/api/projects/${project._id}`, { method: 'DELETE' })
    toast.success('Project deleted')
    onUpdate()
  }

  const done = tasks.filter((t) => t.status === 'completed').length

  return (
    <div className="rounded-lg border border-border bg-background/50 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <FolderOpen className="h-4 w-4 text-primary shrink-0" />
          <span className="font-medium text-sm truncate">{project.title}</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize shrink-0 ${statusColors[project.status] ?? ''}`}>
            {project.status.replace('_', ' ')}
          </span>
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          <span className="text-xs text-muted-foreground mr-1">{done}/{tasks.length} tasks</span>
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger render={<Button variant="ghost" size="icon-xs" />}>
              <Pencil className="h-3 w-3" />
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Edit project</DialogTitle></DialogHeader>
              <ProjectForm milestoneId={project.milestoneId} goalId={project.goalId} project={project} onSuccess={() => { setEditOpen(false); onUpdate() }} />
            </DialogContent>
          </Dialog>
          <Button variant="ghost" size="icon-xs" onClick={deleteProject}>
            <Trash2 className="h-3 w-3 text-destructive" />
          </Button>
          <Button variant="ghost" size="icon-xs" onClick={() => setExpanded(!expanded)}>
            {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </Button>
        </div>
      </div>

      {project.progressPercent > 0 && (
        <div className="flex items-center gap-2">
          <Progress value={project.progressPercent} className="h-1.5 flex-1" />
          <span className="text-xs text-muted-foreground w-8">{project.progressPercent}%</span>
        </div>
      )}

      {expanded && (
        <div className="space-y-2 pl-2">
          {loadingTasks && <div className="h-8 bg-muted animate-pulse rounded" />}
          {!loadingTasks && tasks.map((task) => (
            <TaskCard key={task._id} task={task} onUpdate={fetchTasks} />
          ))}
          {!loadingTasks && tasks.length === 0 && (
            <p className="text-xs text-muted-foreground py-2 text-center">No tasks yet</p>
          )}
          <Dialog open={addTaskOpen} onOpenChange={setAddTaskOpen}>
            <DialogTrigger render={<Button variant="ghost" size="xs" className="w-full justify-start text-muted-foreground" />}>
              <Plus className="h-3 w-3 mr-1" /> Add task
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Add task to {project.title}</DialogTitle></DialogHeader>
              <TaskForm projectId={project._id} onSuccess={() => { setAddTaskOpen(false); fetchTasks() }} />
            </DialogContent>
          </Dialog>
        </div>
      )}
    </div>
  )
}

// ── Milestone Card ────────────────────────────────────────────────────────────
function MilestoneCard({ milestone, onUpdate }: { milestone: Milestone; onUpdate: () => void }) {
  const [projects, setProjects] = useState<Project[]>([])
  const [expanded, setExpanded] = useState(true)
  const [addProjectOpen, setAddProjectOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)

  const fetchProjects = useCallback(async () => {
    const res = await fetch(`/api/projects?milestoneId=${milestone._id}`)
    setProjects(await res.json())
  }, [milestone._id])

  useEffect(() => { fetchProjects() }, [fetchProjects])

  async function deleteMilestone() {
    if (!confirm('Delete this milestone and all its projects and tasks?')) return
    await fetch(`/api/milestones/${milestone._id}`, { method: 'DELETE' })
    toast.success('Milestone deleted')
    onUpdate()
  }

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 flex-1">
          <Flag className="h-4 w-4 text-primary shrink-0" />
          <h3 className="font-semibold">{milestone.title}</h3>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColors[milestone.status] ?? ''}`}>
            {milestone.status.replace('_', ' ')}
          </span>
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger render={<Button variant="ghost" size="icon-xs" />}>
              <Pencil className="h-3.5 w-3.5" />
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Edit milestone</DialogTitle></DialogHeader>
              <MilestoneForm goalId={milestone.goalId} milestone={milestone} onSuccess={() => { setEditOpen(false); onUpdate() }} />
            </DialogContent>
          </Dialog>
          <Button variant="ghost" size="icon-xs" onClick={deleteMilestone}>
            <Trash2 className="h-3.5 w-3.5 text-destructive" />
          </Button>
          <Button variant="ghost" size="icon-xs" onClick={() => setExpanded(!expanded)}>
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {milestone.description && <p className="text-sm text-muted-foreground mb-3">{milestone.description}</p>}

      {expanded && (
        <div className="space-y-3 pl-2">
          {projects.map((project) => (
            <ProjectCard key={project._id} project={project} onUpdate={fetchProjects} />
          ))}
          {projects.length === 0 && (
            <p className="text-sm text-muted-foreground py-3 text-center">No projects in this milestone yet</p>
          )}
          <Dialog open={addProjectOpen} onOpenChange={setAddProjectOpen}>
            <DialogTrigger render={<Button variant="outline" size="sm" className="w-full" />}>
              <Plus className="h-3.5 w-3.5 mr-1.5" /> Add project
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Add project to {milestone.title}</DialogTitle></DialogHeader>
              <ProjectForm milestoneId={milestone._id} goalId={milestone.goalId} onSuccess={() => { setAddProjectOpen(false); fetchProjects() }} />
            </DialogContent>
          </Dialog>
        </div>
      )}
    </Card>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function GoalDetailPage() {
  const params = useParams()
  const id = params.id as string

  const [goal, setGoal] = useState<Goal | null>(null)
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [loading, setLoading] = useState(true)
  const [addMilestoneOpen, setAddMilestoneOpen] = useState(false)

  const fetchGoal = useCallback(async () => {
    const [goalRes, msRes] = await Promise.all([
      fetch(`/api/goals/${id}`),
      fetch(`/api/milestones?goalId=${id}`),
    ])
    if (goalRes.ok) setGoal(await goalRes.json())
    if (msRes.ok) setMilestones(await msRes.json())
    setLoading(false)
  }, [id])

  useEffect(() => { fetchGoal() }, [fetchGoal])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-48 bg-muted animate-pulse rounded" />
        <Card className="h-32 animate-pulse bg-muted" />
        <div className="space-y-4">{[1, 2].map((i) => <Card key={i} className="h-24 animate-pulse bg-muted" />)}</div>
      </div>
    )
  }

  if (!goal) return <div className="text-center py-20 text-muted-foreground">Goal not found.</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/dashboard/goals" className="hover:underline">Goals</Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground font-medium">{goal.title}</span>
      </div>

      {/* Goal header */}
      <Card className="p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <Target className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{goal.title}</h1>
            {goal.description && <p className="mt-1 text-muted-foreground">{goal.description}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant="outline" className="capitalize">{goal.priority} priority</Badge>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColors[goal.status] ?? ''}`}>
                {goal.status.replace('_', ' ')}
              </span>
              {goal.targetDate && (
                <Badge variant="outline">Target: {new Date(goal.targetDate).toLocaleDateString()}</Badge>
              )}
            </div>
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-sm">
                <span>Overall progress</span>
                <span className="font-semibold">{goal.progressPercent}%</span>
              </div>
              <Progress value={goal.progressPercent} className="h-2" />
            </div>
          </div>
        </div>
      </Card>

      {/* Milestones */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="flex items-center gap-2 font-semibold text-lg">
            <Flag className="h-5 w-5" /> Milestones
            <Badge variant="secondary">{milestones.length}</Badge>
          </h2>
          <Dialog open={addMilestoneOpen} onOpenChange={setAddMilestoneOpen}>
            <DialogTrigger render={<Button size="sm" />}>
              <Plus className="h-4 w-4 mr-1" /> Add milestone
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add milestone to {goal.title}</DialogTitle></DialogHeader>
              <MilestoneForm goalId={id} onSuccess={() => { setAddMilestoneOpen(false); fetchGoal() }} />
            </DialogContent>
          </Dialog>
        </div>

        {milestones.length === 0 && (
          <Card className="p-10 text-center">
            <Flag className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
            <h3 className="font-semibold">No milestones yet</h3>
            <p className="text-sm text-muted-foreground mt-1">Break your goal into milestones to track progress step by step.</p>
          </Card>
        )}

        <div className="space-y-4">
          {milestones.map((milestone) => (
            <MilestoneCard key={milestone._id} milestone={milestone} onUpdate={fetchGoal} />
          ))}
        </div>
      </div>
    </div>
  )
}
