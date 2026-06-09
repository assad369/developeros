'use client'

import { useState, useEffect, useRef } from 'react'
import { useTimerStore } from '@/store/useTimerStore'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Play, Pause, Square, RotateCcw, Timer } from 'lucide-react'
import type { SessionCategory } from '@/store/useTimerStore'
import { format } from 'date-fns'

interface Session {
  _id: string
  category: string
  durationMinutes: number
  startTime: string
}

const CATEGORY_LABELS: Record<SessionCategory, string> = {
  deep_work: 'Deep Work',
  learning: 'Learning',
  project_development: 'Project Dev',
  meetings: 'Meetings',
  research: 'Research',
  entertainment: 'Entertainment',
  personal: 'Personal',
}

const POMODORO_DURATIONS = [
  { mode: 'pomodoro', label: '25 min work', duration: 25 * 60 },
  { mode: 'short_break', label: '5 min break', duration: 5 * 60 },
  { mode: 'long_break', label: '15 min break', duration: 15 * 60 },
]

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function FocusPage() {
  const timer = useTimerStore()
  const [sessions, setSessions] = useState<Session[]>([])
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const [elapsed, setElapsed] = useState(0)

  const duration =
    timer.mode === 'custom' ? timer.customDuration : ({ pomodoro: 25 * 60, short_break: 5 * 60, long_break: 15 * 60 }[timer.mode] ?? 25 * 60)
  const remaining = Math.max(0, duration - elapsed)

  useEffect(() => {
    fetch('/api/focus-sessions?limit=10')
      .then((r) => r.json())
      .then(setSessions)
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (timer.isRunning) {
      intervalRef.current = setInterval(() => {
        const liveElapsed = timer.elapsed + (timer.startTime ? Math.floor((Date.now() - timer.startTime) / 1000) : 0)
        setElapsed(liveElapsed)
      }, 1000)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
      setElapsed(timer.elapsed)
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [timer.isRunning, timer.startTime, timer.elapsed])

  const progress = duration > 0 ? Math.min(100, (elapsed / duration) * 100) : 0

  async function handleStop() {
    await timer.stop()
    setElapsed(0)
    const res = await fetch('/api/focus-sessions?limit=10')
    setSessions(await res.json())
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Focus Timer</h1>
        <p className="text-muted-foreground">Deep work sessions with Pomodoro or custom timer</p>
      </div>

      {/* Timer card */}
      <Card className="p-8 text-center">
        {/* Circular progress */}
        <div className="relative mx-auto mb-6 h-40 w-40">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="6" className="text-muted" />
            <circle
              cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="6"
              strokeLinecap="round"
              className="text-primary transition-all duration-1000"
              strokeDasharray={`${2 * Math.PI * 42}`}
              strokeDashoffset={`${2 * Math.PI * 42 * (1 - progress / 100)}`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-mono font-bold">{formatTime(remaining)}</span>
            <span className="text-xs text-muted-foreground capitalize">{timer.mode.replace('_', ' ')}</span>
          </div>
        </div>

        {/* Mode selector */}
        <div className="mb-6 flex justify-center gap-2">
          {POMODORO_DURATIONS.map((p) => (
            <Button
              key={p.mode}
              variant={timer.mode === p.mode ? 'default' : 'outline'}
              size="sm"
              onClick={() => { timer.reset(); useTimerStore.setState({ mode: p.mode as 'pomodoro' | 'short_break' | 'long_break', elapsed: 0 }); setElapsed(0) }}
            >
              {p.label}
            </Button>
          ))}
        </div>

        {/* Category selector */}
        {!timer.isRunning && elapsed === 0 && (
          <div className="mb-6 flex justify-center">
            <Select
              value={timer.category}
              onValueChange={(v) => useTimerStore.setState({ category: v as SessionCategory })}
            >
              <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Controls */}
        <div className="flex justify-center gap-3">
          {!timer.isRunning && elapsed === 0 && (
            <Button onClick={() => timer.start({ mode: timer.mode, category: timer.category })}>
              <Play className="mr-2 h-4 w-4" /> Start
            </Button>
          )}
          {timer.isRunning && (
            <Button variant="outline" onClick={() => timer.pause()}>
              <Pause className="mr-2 h-4 w-4" /> Pause
            </Button>
          )}
          {!timer.isRunning && elapsed > 0 && (
            <Button onClick={() => timer.resume()}>
              <Play className="mr-2 h-4 w-4" /> Resume
            </Button>
          )}
          {elapsed > 0 && (
            <Button variant="destructive" onClick={handleStop}>
              <Square className="mr-2 h-4 w-4" /> Stop & Save
            </Button>
          )}
          {elapsed > 0 && (
            <Button variant="ghost" onClick={() => { timer.reset(); setElapsed(0) }}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          )}
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          Pomodoros today: <strong>{timer.pomodoroCount}</strong>
        </p>
      </Card>

      {/* Session history */}
      <Card className="p-5">
        <div className="mb-4 flex items-center gap-2">
          <Timer className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">Recent Sessions</h3>
        </div>
        {sessions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No sessions yet. Complete your first focus session!</p>
        ) : (
          <ul className="space-y-2">
            {sessions.map((s) => (
              <li key={s._id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="text-sm font-medium capitalize">{s.category.replace('_', ' ')}</p>
                  <p className="text-xs text-muted-foreground">{format(new Date(s.startTime), 'MMM d, h:mm a')}</p>
                </div>
                <Badge variant="secondary">{s.durationMinutes} min</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
