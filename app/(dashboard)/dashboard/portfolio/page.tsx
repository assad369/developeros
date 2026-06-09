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
import { Plus, Code2, ExternalLink, GitBranch, Loader2, Trash2 } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { portfolioProjectSchema, type PortfolioProjectInput } from '@/lib/validations/portfolio'

interface Project {
  _id: string
  name: string
  description?: string
  techStack: string[]
  githubUrl?: string
  liveUrl?: string
  progressPercent: number
  status: string
}

const STATUS_LABELS: Record<string, string> = {
  planning: 'Planning',
  in_progress: 'In Progress',
  completed: 'Completed',
  published: 'Published',
}

function ProjectForm({ onSuccess }: { onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const [techInput, setTechInput] = useState('')
  const form = useForm<PortfolioProjectInput>({
    resolver: zodResolver(portfolioProjectSchema),
    defaultValues: { name: '', description: '', techStack: [], progressPercent: 0, status: 'planning', featured: false },
  })

  async function onSubmit(data: PortfolioProjectInput) {
    setLoading(true)
    try {
      const res = await fetch('/api/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error()
      const result = await res.json()
      toast.success('Project added!')
      if (result.newAchievements?.length > 0) {
        result.newAchievements.forEach((a: { title: string }) => toast.success(`Achievement: ${a.title}!`))
      }
      onSuccess()
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const techStack = form.watch('techStack') ?? []

  function addTech() {
    if (techInput.trim() && !techStack.includes(techInput.trim())) {
      form.setValue('techStack', [...techStack, techInput.trim()])
      setTechInput('')
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="name" render={({ field }) => (
          <FormItem><FormLabel>Project name</FormLabel><FormControl><Input placeholder="E-Commerce App" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea rows={2} placeholder="Brief description..." {...field} /></FormControl></FormItem>
        )} />
        <div>
          <FormLabel>Tech stack</FormLabel>
          <div className="flex gap-2 mt-1.5">
            <Input value={techInput} onChange={(e) => setTechInput(e.target.value)} placeholder="React, Flutter..." onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTech() } }} />
            <Button type="button" variant="outline" onClick={addTech}>Add</Button>
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {techStack.map((t) => (
              <Badge key={t} variant="secondary" className="cursor-pointer" onClick={() => form.setValue('techStack', techStack.filter((x) => x !== t))}>
                {t} ×
              </Badge>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="githubUrl" render={({ field }) => (
            <FormItem><FormLabel>GitHub URL</FormLabel><FormControl><Input placeholder="https://github.com/..." {...field} /></FormControl></FormItem>
          )} />
          <FormField control={form.control} name="liveUrl" render={({ field }) => (
            <FormItem><FormLabel>Live URL</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl></FormItem>
          )} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="status" render={({ field }) => (
            <FormItem><FormLabel>Status</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent>{Object.entries(STATUS_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select></FormItem>
          )} />
          <FormField control={form.control} name="progressPercent" render={({ field }) => (
            <FormItem><FormLabel>Progress %</FormLabel><FormControl><Input type="number" min={0} max={100} {...field} onChange={(e) => field.onChange(Number(e.target.value))} /></FormControl></FormItem>
          )} />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Add project
        </Button>
      </form>
    </Form>
  )
}

export default function PortfolioPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)

  async function fetchProjects() {
    const res = await fetch('/api/portfolio')
    setProjects(await res.json())
    setLoading(false)
  }

  useEffect(() => { fetchProjects() }, [])

  async function deleteProject(id: string) {
    await fetch(`/api/portfolio/${id}`, { method: 'DELETE' })
    toast.success('Project removed')
    fetchProjects()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Portfolio Projects</h1>
          <p className="text-muted-foreground">Showcase your work and track progress</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button size="sm" />}>
            <Plus className="mr-2 h-4 w-4" />Add project
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Add portfolio project</DialogTitle></DialogHeader>
            <ProjectForm onSuccess={() => { setOpen(false); fetchProjects() }} />
          </DialogContent>
        </Dialog>
      </div>

      {loading && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3].map(i => <Card key={i} className="h-40 animate-pulse bg-muted" />)}</div>}

      {!loading && projects.length === 0 && (
        <Card className="p-12 text-center">
          <Code2 className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 font-semibold">No portfolio projects yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">Add projects to showcase your work and track progress.</p>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <Card key={p._id} className="p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between">
              <h3 className="font-semibold">{p.name}</h3>
              <div className="flex gap-1">
                {p.githubUrl && (
                  <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ variant: 'ghost', size: 'icon-xs' }))}>
                    <GitBranch className="h-3 w-3" />
                  </a>
                )}
                {p.liveUrl && (
                  <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ variant: 'ghost', size: 'icon-xs' }))}>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <Button variant="ghost" size="icon-xs" onClick={() => deleteProject(p._id)}><Trash2 className="h-3 w-3 text-destructive" /></Button>
              </div>
            </div>
            {p.description && <p className="text-sm text-muted-foreground line-clamp-2">{p.description}</p>}
            <div className="flex flex-wrap gap-1">
              {p.techStack.map((t) => <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>)}
            </div>
            <Badge variant="outline" className="w-fit text-xs">{STATUS_LABELS[p.status]}</Badge>
            <div>
              <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                <span>Progress</span><span>{p.progressPercent}%</span>
              </div>
              <Progress value={p.progressPercent} className="h-1.5" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
