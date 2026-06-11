'use client'

import { useState, useEffect, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Plus, CheckSquare, Clock, Play, Square, Pause, Loader2, Trash2,
  ChevronDown, ChevronUp, Pencil, Tag, CalendarDays, CalendarClock,
} from 'lucide-react'
import { format } from 'date-fns'
import { taskSchema, type TaskInput } from '@/lib/validations/task'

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

interface Subtask {
  title: string
  completed: boolean
}

interface Task {
  _id: string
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
  projectId?: string
}

const priorityColors: Record<string, string> = {
  urgent: 'destructive',
  high: 'secondary',
  medium: 'outline',
  low: 'outline',
}

const statusColors: Record<string, string> = {
  todo: 'bg-muted text-muted-foreground',
  in_progress: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
}

const columns = [
  { id: 'todo', label: 'To Do' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Done' },
]

// ── Task Form ─────────────────────────────────────────────────────────────────
function TaskForm({ task, onSuccess }: { task?: Task; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const [tagsInput, setTagsInput] = useState(task?.tags.join(', ') ?? '')
  const [subtasksInput, setSubtasksInput] = useState(task?.subtasks.map((s) => s.title).join('\n') ?? '')

  const form = useForm<TaskInput>({
    resolver: zodResolver(taskSchema),
    defaultValues: task
      ? {
          title: task.title,
          description: task.description ?? '',
          priority: task.priority as TaskInput['priority'],
          status: task.status as TaskInput['status'],
          dueDate: task.dueDate ?? '',
          scheduledStart: toLocalDateTime(task.scheduledStart),
          scheduledEnd: toLocalDateTime(task.scheduledEnd),
          estimatedMinutes: task.estimatedMinutes,
          notes: task.notes ?? '',
          tags: task.tags,
          subtasks: task.subtasks,
        }
      : { title: '', description: '', priority: 'medium', status: 'todo', scheduledStart: '', scheduledEnd: '', tags: [], subtasks: [] },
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
      const res = await fetch(task ? `/api/tasks/${task._id}` : '/api/tasks', {
        method: task ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, tags, subtasks }),
      })
      if (!res.ok) throw new Error()
      toast.success(task ? 'Task updated' : 'Task created')
      if (!task) form.reset({ title: '', description: '', priority: 'medium', status: 'todo', scheduledStart: '', scheduledEnd: '', tags: [], subtasks: [] })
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
          <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="Task title..." {...field} /></FormControl><FormMessage /></FormItem>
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
            <FormItem><FormLabel>Estimated (min)</FormLabel><FormControl><Input type="number" min={1} placeholder="e.g. 60" {...field} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} /></FormControl></FormItem>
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
          <Textarea rows={3} value={subtasksInput} onChange={(e) => setSubtasksInput(e.target.value)} placeholder="Setup project&#10;Create screens&#10;Add tests" />
        </div>
        <FormField control={form.control} name="notes" render={({ field }) => (
          <FormItem><FormLabel>Notes</FormLabel><FormControl><Textarea rows={2} placeholder="Additional notes, links, code snippets..." {...field} /></FormControl></FormItem>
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
    const tick = () => setElapsed(Math.floor((Date.now() - new Date(task.timerStartedAt!).getTime()) / 60000))
    tick()
    const interval = setInterval(tick, 10000)
    return () => clearInterval(interval)
  }, [task.timerRunning, task.timerStartedAt])

  async function timerAction(action: 'start' | 'stop' | 'pause') {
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
    const subtasks = task.subtasks.map((s, i) => (i === idx ? { ...s, completed } : s))
    await fetch(`/api/tasks/${task._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subtasks }),
    })
    onUpdate()
  }

  async function markDone() {
    if (task.timerRunning) await fetch(`/api/tasks/${task._id}/timer`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'stop' }) })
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

  const completedSubs = task.subtasks.filter((s) => s.completed).length
  const totalTime = task.actualMinutes + (task.timerRunning ? elapsed : 0)
  const isOverdue = task.dueDate && task.status !== 'completed' && new Date(task.dueDate) < new Date()
  const timeBlock = formatTimeBlock(task.scheduledStart, task.scheduledEnd)

  return (
    <div className="rounded-lg border border-border bg-card p-3 space-y-2 hover:border-primary/30 transition-colors">
      <div className="flex items-start gap-2">
        <Checkbox
          checked={task.status === 'completed'}
          onCheckedChange={(v) => {
            if (v) markDone()
            else fetch(`/api/tasks/${task._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'todo' }) }).then(onUpdate)
          }}
          className="mt-0.5 shrink-0"
        />
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium leading-snug ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
            {task.title}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 mt-1">
            <Badge variant={priorityColors[task.priority] as 'destructive' | 'secondary' | 'outline'} className="text-xs h-4 capitalize">
              {task.priority}
            </Badge>
            {totalTime > 0 && (
              <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />{totalTime}m
                {task.timerRunning && <span className="text-green-500 animate-pulse ml-0.5">●</span>}
              </span>
            )}
            {task.estimatedMinutes && (
              <span className="text-xs text-muted-foreground">/{task.estimatedMinutes}m</span>
            )}
            {task.dueDate && (
              <span className={`flex items-center gap-0.5 text-xs ${isOverdue ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
                <CalendarDays className="h-3 w-3" />
                {new Date(task.dueDate).toLocaleDateString()}
              </span>
            )}
            {timeBlock && (
              <span className="flex items-center gap-0.5 text-xs text-primary">
                <CalendarClock className="h-3 w-3" />
                {timeBlock}
              </span>
            )}
            {task.tags.length > 0 && (
              <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                <Tag className="h-2.5 w-2.5" />
                {task.tags.slice(0, 2).join(', ')}
                {task.tags.length > 2 && ` +${task.tags.length - 2}`}
              </span>
            )}
            {task.subtasks.length > 0 && (
              <span className="text-xs text-muted-foreground">{completedSubs}/{task.subtasks.length} subtasks</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          {task.status !== 'completed' && !task.timerRunning && (
            <Button variant="ghost" size="icon-xs" onClick={() => timerAction('start')} disabled={timerLoading} title="Start timer">
              <Play className="h-3 w-3 text-green-600" />
            </Button>
          )}
          {task.timerRunning && (
            <>
              <Button variant="ghost" size="icon-xs" onClick={() => timerAction('pause')} disabled={timerLoading} title="Pause timer">
                <Pause className="h-3 w-3 text-amber-500" />
              </Button>
              <Button variant="ghost" size="icon-xs" onClick={() => timerAction('stop')} disabled={timerLoading} title="Stop timer">
                <Square className="h-3 w-3 text-destructive" />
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
              <TaskForm task={task} onSuccess={() => { setEditOpen(false); onUpdate() }} />
            </DialogContent>
          </Dialog>
          <Button variant="ghost" size="icon-xs" onClick={deleteTask}>
            <Trash2 className="h-3 w-3 text-destructive" />
          </Button>
        </div>
      </div>

      {task.description && !expanded && (
        <p className="text-xs text-muted-foreground ml-6 line-clamp-1">{task.description}</p>
      )}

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
        <p className="text-xs text-muted-foreground ml-6 italic border-l-2 border-border pl-2 line-clamp-2">
          {task.notes}
        </p>
      )}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [search, setSearch] = useState('')

  const fetchTasks = useCallback(async () => {
    const res = await fetch('/api/tasks')
    setTasks(await res.json())
    setLoading(false)
  }, [])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  const filtered = tasks.filter((t) => {
    const matchesPriority = filterPriority === 'all' || t.priority === filterPriority
    const matchesSearch = !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.tags.some((tag) => tag.toLowerCase().includes(search.toLowerCase()))
    return matchesPriority && matchesSearch
  })

  const tasksByStatus = (status: string) => filtered.filter((t) => t.status === status)
  const running = tasks.find((t) => t.timerRunning)

  const totalTime = tasks.reduce((sum, t) => sum + t.actualMinutes, 0)
  const completed = tasks.filter((t) => t.status === 'completed').length
  const overdue = tasks.filter((t) => t.dueDate && t.status !== 'completed' && new Date(t.dueDate) < new Date()).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tasks</h1>
          <p className="text-muted-foreground">Manage your tasks with timers and subtasks</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button size="sm" />}>
            <Plus className="mr-2 h-4 w-4" />New task
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Create a new task</DialogTitle></DialogHeader>
            <TaskForm onSuccess={() => { setOpen(false); fetchTasks() }} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-4">
        <Card className="p-3 text-center">
          <p className="text-xl font-bold">{tasks.length}</p>
          <p className="text-xs text-muted-foreground">Total tasks</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-xl font-bold text-green-600">{completed}</p>
          <p className="text-xs text-muted-foreground">Completed</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-xl font-bold">{Math.round(totalTime / 60)}h {totalTime % 60}m</p>
          <p className="text-xs text-muted-foreground">Time tracked</p>
        </Card>
        <Card className={`p-3 text-center ${overdue > 0 ? 'border-destructive/50' : ''}`}>
          <p className={`text-xl font-bold ${overdue > 0 ? 'text-destructive' : ''}`}>{overdue}</p>
          <p className="text-xs text-muted-foreground">Overdue</p>
        </Card>
      </div>

      {/* Active timer banner */}
      {running && (
        <Card className="p-3 border-green-500/50 bg-green-50 dark:bg-green-900/10 flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-sm font-medium flex-1">Timer running: <span className="text-primary">{running.title}</span></span>
          <Button size="xs" variant="outline" onClick={() => {
            fetch(`/api/tasks/${running._id}/timer`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'stop' }) }).then(fetchTasks)
          }}>
            <Square className="h-3 w-3 mr-1" /> Stop
          </Button>
        </Card>
      )}

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <Input
          className="max-w-xs"
          placeholder="Search tasks or tags..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select value={filterPriority} onValueChange={(v) => v && setFilterPriority(v)}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            <SelectItem value="urgent">Urgent</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="board">
        <TabsList>
          <TabsTrigger value="board">Board</TabsTrigger>
          <TabsTrigger value="list">List</TabsTrigger>
        </TabsList>

        <TabsContent value="board" className="mt-4">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-3">
              {[1, 2, 3].map((i) => <Card key={i} className="h-40 animate-pulse bg-muted" />)}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              {columns.map((col) => (
                <div key={col.id} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-sm">{col.label}</h3>
                    <Badge variant="secondary" className="text-xs">{tasksByStatus(col.id).length}</Badge>
                  </div>
                  {tasksByStatus(col.id).length === 0 ? (
                    <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                      No tasks
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {tasksByStatus(col.id).map((task) => (
                        <TaskCard key={task._id} task={task} onUpdate={fetchTasks} />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="list" className="mt-4">
          <div className="space-y-2">
            {filtered.length === 0 && !loading && (
              <Card className="p-10 text-center">
                <CheckSquare className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
                <p className="text-sm text-muted-foreground">No tasks found.</p>
              </Card>
            )}
            {filtered.map((task) => (
              <div key={task._id} className="flex items-center gap-3 rounded-lg border border-border p-3 hover:border-primary/30 transition-colors">
                <Checkbox
                  checked={task.status === 'completed'}
                  onCheckedChange={(v) => {
                    if (v) {
                      fetch(`/api/tasks/${task._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'completed' }) }).then(fetchTasks)
                    } else {
                      fetch(`/api/tasks/${task._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'todo' }) }).then(fetchTasks)
                    }
                  }}
                />
                <div className="flex-1 min-w-0">
                  <span className={`text-sm truncate block ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
                    {task.title}
                  </span>
                  {task.tags.length > 0 && (
                    <div className="flex gap-1 mt-0.5">
                      {task.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="text-xs bg-muted rounded px-1.5 py-0.5">{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={priorityColors[task.priority] as 'destructive' | 'secondary' | 'outline'} className="capitalize text-xs">
                    {task.priority}
                  </Badge>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColors[task.status] ?? ''}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                  {task.actualMinutes > 0 && (
                    <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />{task.actualMinutes}m
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
