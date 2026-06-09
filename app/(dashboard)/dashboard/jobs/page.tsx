'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Briefcase, Loader2, Trash2 } from 'lucide-react'
import { jobApplicationSchema, type JobApplicationInput } from '@/lib/validations/job'
import { format } from 'date-fns'

interface Job {
  _id: string
  company: string
  position: string
  location?: string
  applyDate: string
  status: string
  source?: string
  salary?: string
}

const STATUS_COLORS: Record<string, string> = {
  draft: 'outline',
  applied: 'secondary',
  interview_scheduled: 'secondary',
  technical_assessment: 'secondary',
  final_interview: 'secondary',
  offer_received: 'secondary',
  rejected: 'destructive',
  withdrawn: 'outline',
}

const STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  applied: 'Applied',
  interview_scheduled: 'Interview',
  technical_assessment: 'Technical',
  final_interview: 'Final Round',
  offer_received: 'Offer',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
}

function JobForm({ onSuccess }: { onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const form = useForm<JobApplicationInput>({
    resolver: zodResolver(jobApplicationSchema),
    defaultValues: { company: '', position: '', applyDate: format(new Date(), 'yyyy-MM-dd'), status: 'applied' },
  })

  async function onSubmit(data: JobApplicationInput) {
    setLoading(true)
    try {
      const res = await fetch('/api/job-applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error()
      const result = await res.json()
      toast.success('Job application added!')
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

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="company" render={({ field }) => (
            <FormItem><FormLabel>Company</FormLabel><FormControl><Input placeholder="Google" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="position" render={({ field }) => (
            <FormItem><FormLabel>Position</FormLabel><FormControl><Input placeholder="Flutter Developer" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="location" render={({ field }) => (
            <FormItem><FormLabel>Location</FormLabel><FormControl><Input placeholder="Remote / City" {...field} /></FormControl></FormItem>
          )} />
          <FormField control={form.control} name="applyDate" render={({ field }) => (
            <FormItem><FormLabel>Apply date</FormLabel><FormControl><Input type="date" {...field} /></FormControl></FormItem>
          )} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="status" render={({ field }) => (
            <FormItem><FormLabel>Status</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent>
              {Object.entries(STATUS_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent></Select></FormItem>
          )} />
          <FormField control={form.control} name="source" render={({ field }) => (
            <FormItem><FormLabel>Source</FormLabel><FormControl><Input placeholder="LinkedIn, Indeed..." {...field} /></FormControl></FormItem>
          )} />
        </div>
        <FormField control={form.control} name="notes" render={({ field }) => (
          <FormItem><FormLabel>Notes</FormLabel><FormControl><Textarea rows={2} placeholder="Job description, contact info..." {...field} /></FormControl></FormItem>
        )} />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Add application
        </Button>
      </form>
    </Form>
  )
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)

  async function fetchJobs() {
    const res = await fetch('/api/job-applications')
    setJobs(await res.json())
    setLoading(false)
  }

  useEffect(() => { fetchJobs() }, [])

  async function deleteJob(id: string) {
    await fetch(`/api/job-applications/${id}`, { method: 'DELETE' })
    toast.success('Removed')
    fetchJobs()
  }

  const stats = {
    total: jobs.length,
    interviews: jobs.filter((j) => ['interview_scheduled', 'technical_assessment', 'final_interview'].includes(j.status)).length,
    offers: jobs.filter((j) => j.status === 'offer_received').length,
    interviewRate: jobs.length > 0 ? Math.round((jobs.filter((j) => j.status !== 'draft' && j.status !== 'applied' && j.status !== 'rejected').length / jobs.length) * 100) : 0,
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Job Applications</h1>
          <p className="text-muted-foreground">Track your career journey</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button size="sm" />}>
              <Plus className="mr-2 h-4 w-4" />Add application
            </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Track a job application</DialogTitle></DialogHeader>
            <JobForm onSuccess={() => { setOpen(false); fetchJobs() }} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: 'Total applications', value: stats.total },
          { label: 'Interviews', value: stats.interviews },
          { label: 'Offers', value: stats.offers },
          { label: 'Interview rate', value: `${stats.interviewRate}%` },
        ].map((s) => (
          <Card key={s.label} className="p-4 text-center">
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
          </Card>
        ))}
      </div>

      {loading && <Card className="h-40 animate-pulse bg-muted" />}

      {!loading && jobs.length === 0 && (
        <Card className="p-12 text-center">
          <Briefcase className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 font-semibold">No applications yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">Start tracking your job applications to measure your progress.</p>
        </Card>
      )}

      {jobs.length > 0 && (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Position</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobs.map((job) => (
                <TableRow key={job._id}>
                  <TableCell className="font-medium">{job.company}</TableCell>
                  <TableCell>{job.position}</TableCell>
                  <TableCell className="text-muted-foreground">{job.location ?? '—'}</TableCell>
                  <TableCell className="text-muted-foreground">{format(new Date(job.applyDate), 'MMM d')}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_COLORS[job.status] as 'destructive' | 'secondary' | 'outline'} className="text-xs whitespace-nowrap">
                      {STATUS_LABELS[job.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon-xs" onClick={() => deleteJob(job._id)}>
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  )
}
