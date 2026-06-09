'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { PenLine, Loader2, Smile, Zap, Target, TrendingUp } from 'lucide-react'
import { dailyReflectionSchema, type DailyReflectionInput } from '@/lib/validations/reflection'
import { format } from 'date-fns'

interface Reflection {
  _id: string
  date: string
  accomplishments: string
  mood: number
  energy: number
  focus: number
  motivation: number
}

function DailyReflectionForm({ onSuccess }: { onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const today = format(new Date(), 'yyyy-MM-dd')

  const form = useForm<DailyReflectionInput>({
    resolver: zodResolver(dailyReflectionSchema),
    defaultValues: { date: today, accomplishments: '', learned: '', wentWell: '', challenges: '', improvements: '', mood: 7, energy: 7, focus: 7, motivation: 7 },
  })

  const [mood, energy, focus, motivation] = [
    form.watch('mood'), form.watch('energy'), form.watch('focus'), form.watch('motivation')
  ]

  async function onSubmit(data: DailyReflectionInput) {
    setLoading(true)
    try {
      const res = await fetch('/api/reflections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error()
      toast.success('Reflection saved!')
      onSuccess()
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField control={form.control} name="date" render={({ field }) => (
          <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl></FormItem>
        )} />

        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { name: 'mood' as const, label: 'Mood', icon: Smile, value: mood },
            { name: 'energy' as const, label: 'Energy', icon: Zap, value: energy },
            { name: 'focus' as const, label: 'Focus', icon: Target, value: focus },
            { name: 'motivation' as const, label: 'Motivation', icon: TrendingUp, value: motivation },
          ].map(({ name, label, icon: Icon, value }) => (
            <Card key={name} className="p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">{label}</span>
                </div>
                <span className="text-2xl font-bold">{value}<span className="text-xs text-muted-foreground">/10</span></span>
              </div>
              <Slider
                min={1} max={10} step={1}
                value={[value ?? 7]}
                onValueChange={(val) => form.setValue(name, typeof val === 'number' ? val : (val[0] as number))}
              />
            </Card>
          ))}
        </div>

        <div className="space-y-4">
          {[
            { name: 'accomplishments' as const, label: 'What did I accomplish today?', placeholder: 'List your wins, big and small...' },
            { name: 'learned' as const, label: 'What did I learn today?', placeholder: 'Knowledge gained, insights discovered...' },
            { name: 'wentWell' as const, label: 'What went well?', placeholder: 'Positive experiences...' },
            { name: 'challenges' as const, label: 'What challenges did I face?', placeholder: 'Obstacles encountered...' },
            { name: 'improvements' as const, label: 'What can I improve tomorrow?', placeholder: 'Actionable improvements...' },
          ].map(({ name, label, placeholder }) => (
            <FormField key={name} control={form.control} name={name} render={({ field }) => (
              <FormItem>
                <FormLabel>{label}</FormLabel>
                <FormControl><Textarea rows={3} placeholder={placeholder} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          ))}
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save reflection
        </Button>
      </form>
    </Form>
  )
}

export default function ReflectionsPage() {
  const [reflections, setReflections] = useState<Reflection[]>([])

  async function fetchReflections() {
    const res = await fetch('/api/reflections?type=daily&limit=30')
    setReflections(await res.json())
  }

  useEffect(() => { fetchReflections() }, [])

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Daily Reflections</h1>
        <p className="text-muted-foreground">Review your day and track your wellbeing</p>
      </div>

      <Tabs defaultValue="today">
        <TabsList>
          <TabsTrigger value="today">Today&apos;s Reflection</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="mt-6">
          <DailyReflectionForm onSuccess={fetchReflections} />
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          {reflections.length === 0 ? (
            <Card className="p-12 text-center">
              <PenLine className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 font-semibold">No reflections yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">Start reflecting daily to build self-awareness.</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {reflections.map((r) => (
                <Card key={r._id} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{format(new Date(r.date), 'EEEE, MMMM d, yyyy')}</span>
                    <div className="flex gap-3 text-xs text-muted-foreground">
                      <span>Mood: {r.mood}/10</span>
                      <span>Energy: {r.energy}/10</span>
                      <span>Focus: {r.focus}/10</span>
                    </div>
                  </div>
                  {r.accomplishments && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{r.accomplishments}</p>
                  )}
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
