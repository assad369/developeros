'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Brain, RefreshCw } from 'lucide-react'

export function AICoachPanel() {
  const [loading, setLoading] = useState(false)
  const [insights, setInsights] = useState('')
  const [error, setError] = useState('')

  async function generateInsights() {
    setLoading(true)
    setInsights('')
    setError('')

    try {
      const res = await fetch('/api/ai/coach', { method: 'POST' })
      if (!res.ok) throw new Error('Failed to generate insights')
      if (!res.body) throw new Error('No response body')

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let text = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        text += chunk
        setInsights(text)
      }
    } catch {
      setError('Could not generate insights. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">AI Productivity Coach</h3>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={generateInsights}
          disabled={loading}
        >
          <RefreshCw className={`mr-2 h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Analyzing...' : insights ? 'Refresh' : 'Generate Insights'}
        </Button>
      </div>

      {!insights && !loading && !error && (
        <p className="text-sm text-muted-foreground">
          Click &ldquo;Generate Insights&rdquo; to get personalized recommendations based on your recent
          activity.
        </p>
      )}

      {loading && !insights && (
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}

      {insights && (
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <pre className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">{insights}</pre>
        </div>
      )}
    </Card>
  )
}
