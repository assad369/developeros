import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type TimerMode = 'pomodoro' | 'short_break' | 'long_break' | 'custom'
export type SessionCategory =
  | 'deep_work'
  | 'learning'
  | 'project_development'
  | 'meetings'
  | 'research'
  | 'entertainment'
  | 'personal'

interface TimerState {
  isRunning: boolean
  mode: TimerMode
  category: SessionCategory
  taskId: string | null
  taskTitle: string | null
  startTime: number | null
  elapsed: number
  customDuration: number
  pomodoroCount: number
  sessionId: string | null

  start: (opts: { mode?: TimerMode; category?: SessionCategory; taskId?: string; taskTitle?: string; customDuration?: number }) => void
  pause: () => void
  resume: () => void
  stop: () => Promise<void>
  tick: () => void
  reset: () => void
}

const DURATIONS: Record<TimerMode, number> = {
  pomodoro: 25 * 60,
  short_break: 5 * 60,
  long_break: 15 * 60,
  custom: 25 * 60,
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      isRunning: false,
      mode: 'pomodoro',
      category: 'deep_work',
      taskId: null,
      taskTitle: null,
      startTime: null,
      elapsed: 0,
      customDuration: 25 * 60,
      pomodoroCount: 0,
      sessionId: null,

      start: ({ mode = 'pomodoro', category = 'deep_work', taskId = null, taskTitle = null, customDuration }) => {
        set({
          isRunning: true,
          mode,
          category,
          taskId,
          taskTitle,
          startTime: Date.now(),
          elapsed: 0,
          customDuration: customDuration ?? DURATIONS[mode],
          sessionId: crypto.randomUUID(),
        })
      },

      pause: () => {
        const { elapsed, startTime } = get()
        const newElapsed = elapsed + (startTime ? Math.floor((Date.now() - startTime) / 1000) : 0)
        set({ isRunning: false, startTime: null, elapsed: newElapsed })
      },

      resume: () => {
        set({ isRunning: true, startTime: Date.now() })
      },

      tick: () => {
        const { startTime, elapsed } = get()
        if (startTime) {
          const liveElapsed = elapsed + Math.floor((Date.now() - startTime) / 1000)
          set({ elapsed: liveElapsed, startTime: Date.now() })
        }
      },

      stop: async () => {
        const state = get()
        const totalElapsed = state.elapsed + (state.startTime ? Math.floor((Date.now() - state.startTime) / 1000) : 0)
        const durationMinutes = Math.max(1, Math.round(totalElapsed / 60))

        if (durationMinutes >= 1) {
          try {
            await fetch('/api/focus-sessions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                category: state.category,
                taskId: state.taskId,
                durationMinutes,
                startTime: state.startTime ? new Date(state.startTime - state.elapsed * 1000).toISOString() : new Date().toISOString(),
                endTime: new Date().toISOString(),
              }),
            })
          } catch {
            // session save failed silently
          }
        }

        if (state.mode === 'pomodoro') {
          set((s) => ({ pomodoroCount: s.pomodoroCount + 1 }))
        }

        set({ isRunning: false, startTime: null, elapsed: 0, sessionId: null })
      },

      reset: () => {
        set({ isRunning: false, startTime: null, elapsed: 0, sessionId: null })
      },
    }),
    {
      name: 'timer-store',
      partialize: (s) => ({
        pomodoroCount: s.pomodoroCount,
        customDuration: s.customDuration,
      }),
    }
  )
)
