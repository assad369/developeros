'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Plus, TrendingUp, Loader2, Trash2 } from 'lucide-react'
import { skillSchema, type SkillInput } from '@/lib/validations/skill'

interface Skill {
  _id: string
  name: string
  category: string
  rating: number
  learningHours: number
}

function SkillForm({ onSuccess }: { onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const form = useForm<SkillInput>({
    resolver: zodResolver(skillSchema),
    defaultValues: { name: '', category: 'general', rating: 1, learningHours: 0 },
  })
  const rating = form.watch('rating')

  async function onSubmit(data: SkillInput) {
    setLoading(true)
    try {
      const res = await fetch('/api/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error()
      toast.success('Skill added!')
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
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem><FormLabel>Skill name</FormLabel><FormControl><Input placeholder="Flutter" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="category" render={({ field }) => (
            <FormItem><FormLabel>Category</FormLabel><FormControl><Input placeholder="Mobile, Frontend..." {...field} /></FormControl></FormItem>
          )} />
        </div>
        <div>
          <FormLabel>Current rating: {rating}/10</FormLabel>
          <Slider min={1} max={10} step={1} value={[rating ?? 1]} onValueChange={(val) => form.setValue('rating', typeof val === 'number' ? val : (val[0] as number))} className="mt-2" />
        </div>
        <FormField control={form.control} name="learningHours" render={({ field }) => (
          <FormItem><FormLabel>Learning hours invested</FormLabel><FormControl><Input type="number" min={0} {...field} onChange={(e) => field.onChange(Number(e.target.value))} /></FormControl></FormItem>
        )} />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Add skill
        </Button>
      </form>
    </Form>
  )
}

function ratingLabel(r: number): string {
  if (r <= 2) return 'Beginner'
  if (r <= 4) return 'Basic'
  if (r <= 6) return 'Intermediate'
  if (r <= 8) return 'Advanced'
  return 'Expert'
}

function ratingColor(r: number): string {
  if (r <= 3) return 'bg-red-500'
  if (r <= 5) return 'bg-amber-500'
  if (r <= 7) return 'bg-blue-500'
  return 'bg-green-500'
}

export default function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [updating, setUpdating] = useState<string | null>(null)

  async function fetchSkills() {
    const res = await fetch('/api/skills')
    setSkills(await res.json())
    setLoading(false)
  }

  useEffect(() => { fetchSkills() }, [])

  async function updateRating(id: string, rating: number) {
    setUpdating(id)
    await fetch(`/api/skills/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ evaluation: { rating, learningHours: skills.find(s => s._id === id)?.learningHours ?? 0 } }),
    })
    toast.success('Rating updated')
    setSkills((prev) => prev.map((s) => s._id === id ? { ...s, rating } : s))
    setUpdating(null)
  }

  async function deleteSkill(id: string) {
    await fetch(`/api/skills/${id}`, { method: 'DELETE' })
    toast.success('Skill removed')
    fetchSkills()
  }

  const categories = [...new Set(skills.map((s) => s.category))]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Skills</h1>
          <p className="text-muted-foreground">Track and evaluate your technical abilities</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button size="sm" />}>
              <Plus className="mr-2 h-4 w-4" />Add skill
            </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add a new skill</DialogTitle></DialogHeader>
            <SkillForm onSuccess={() => { setOpen(false); fetchSkills() }} />
          </DialogContent>
        </Dialog>
      </div>

      {loading && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3,4].map(i => <Card key={i} className="h-28 animate-pulse bg-muted" />)}</div>}

      {!loading && skills.length === 0 && (
        <Card className="p-12 text-center">
          <TrendingUp className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 font-semibold">No skills tracked yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">Add your technical skills to track growth over time.</p>
        </Card>
      )}

      {categories.map((cat) => (
        <div key={cat}>
          <h2 className="mb-3 font-semibold capitalize text-muted-foreground text-sm">{cat}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {skills.filter((s) => s.category === cat).map((skill) => (
              <Card key={skill._id} className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-medium">{skill.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{skill.learningHours}h invested</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Badge variant="outline" className="text-xs">{ratingLabel(skill.rating)}</Badge>
                    <Button variant="ghost" size="icon-xs" onClick={() => deleteSkill(skill._id)}>
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Proficiency</span><span>{skill.rating}/10</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${ratingColor(skill.rating)}`}
                      style={{ width: `${(skill.rating / 10) * 100}%` }}
                    />
                  </div>
                  <Slider
                    min={1} max={10} step={1}
                    value={[skill.rating]}
                    onValueChange={(val) => setSkills((prev) => prev.map((s) => s._id === skill._id ? { ...s, rating: Array.isArray(val) ? (val[0] ?? s.rating) : val } : s))}
                    onPointerUp={() => updateRating(skill._id, skill.rating)}
                    disabled={updating === skill._id}
                    className="mt-1"
                  />
                </div>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
