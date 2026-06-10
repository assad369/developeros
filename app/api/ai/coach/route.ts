import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import connectDB from '@/lib/db'
import { Task } from '@/models/Task'
import { FocusSession } from '@/models/FocusSession'
import { LearningEntry } from '@/models/LearningEntry'
import { HabitLog } from '@/models/HabitLog'
import { Goal } from '@/models/Goal'
import anthropic from '@/lib/ai'
import { subDays, format } from 'date-fns'

export async function POST() {
  try {
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const userId = session.user.id
    const sevenDaysAgo = subDays(new Date(), 7)

    await connectDB()

    const [tasks, focusSessions, learningEntries, habitLogs, goals] = await Promise.all([
      Task.find({ userId }).sort({ updatedAt: -1 }).limit(20).lean(),
      FocusSession.find({ userId, startTime: { $gte: sevenDaysAgo } }).lean(),
      LearningEntry.find({ userId, date: { $gte: sevenDaysAgo } }).lean(),
      HabitLog.find({ userId, date: { $gte: format(sevenDaysAgo, 'yyyy-MM-dd') } }).lean(),
      Goal.find({ userId, status: { $in: ['not_started', 'in_progress'] } }).lean(),
    ])

    const completedTasks = tasks.filter((t) => t.status === 'completed').length
    const pendingTasks = tasks.filter((t) => t.status === 'todo' || t.status === 'in_progress').length
    const totalFocusMinutes = focusSessions.reduce((sum, s) => sum + s.durationMinutes, 0)
    const totalLearningMinutes = learningEntries.reduce((sum, e) => sum + e.durationMinutes, 0)
    const habitCompletions = habitLogs.filter((l) => l.completed).length

    const contextData = `
User: ${session.user.name}
Date: ${format(new Date(), 'EEEE, MMMM d, yyyy')}

LAST 7 DAYS ACTIVITY:
- Tasks completed: ${completedTasks}
- Tasks pending: ${pendingTasks}
- Focus sessions: ${focusSessions.length} (${Math.round(totalFocusMinutes / 60)} hours total)
- Learning sessions: ${learningEntries.length} (${Math.round(totalLearningMinutes / 60)} hours)
- Topics studied: ${[...new Set(learningEntries.map((e) => e.topic))].join(', ') || 'none'}
- Habit completions: ${habitCompletions}

ACTIVE GOALS:
${goals.map((g) => `- ${g.title} (${g.progressPercent}% complete, priority: ${g.priority})`).join('\n') || 'No active goals'}

PENDING TASKS (sample):
${tasks.filter((t) => t.status === 'todo').slice(0, 5).map((t) => `- ${t.title} (${t.priority})`).join('\n') || 'No pending tasks'}
`

    const anthropicStream = anthropic.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: `You are a personal productivity coach for a software developer. Analyze their recent activity and provide concise, actionable advice in 3 sections:

1. **Daily Summary** - Brief summary of their recent productivity
2. **3 Key Recommendations** - Specific, actionable suggestions to improve
3. **Tomorrow's Focus** - 3 priority tasks/activities to focus on tomorrow

Be encouraging but honest. Keep the response under 400 words. Use markdown formatting.`,
      messages: [
        {
          role: 'user',
          content: `Here is my recent activity data. Please provide my productivity coaching report:\n\n${contextData}`,
        },
      ],
    })

    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of anthropicStream) {
            if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
              controller.enqueue(new TextEncoder().encode(chunk.delta.text))
            }
          }
        } catch (err) {
          controller.error(err)
        } finally {
          controller.close()
        }
      },
    })

    return new Response(readableStream, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  } catch (error) {
    console.error('[AI Coach]', error)
    return NextResponse.json({ error: 'Failed to generate coaching report' }, { status: 500 })
  }
}
