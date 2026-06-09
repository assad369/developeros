'use client'

import { useState, useEffect, useCallback } from 'react'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, BookOpen, Loader2, Trash2, Clock, Search, FileText, Pencil, Tag, X } from 'lucide-react'
import { learningEntrySchema, knowledgeNoteSchema, type LearningEntryInput, type KnowledgeNoteInput } from '@/lib/validations/learning'
import { format } from 'date-fns'

interface LearningEntry {
  _id: string
  date: string
  topic: string
  notes: string
  category: string
  difficulty: string
  durationMinutes: number
  tags: string[]
}

interface KnowledgeNote {
  _id: string
  title: string
  content: string
  category: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

const CATEGORIES = [
  { value: 'frontend', label: 'Frontend' },
  { value: 'backend', label: 'Backend' },
  { value: 'mobile', label: 'Mobile' },
  { value: 'devops', label: 'DevOps' },
  { value: 'database', label: 'Database' },
  { value: 'algorithms', label: 'Algorithms' },
  { value: 'system_design', label: 'System Design' },
  { value: 'soft_skills', label: 'Soft Skills' },
  { value: 'other', label: 'Other' },
]

const KNOWLEDGE_CATEGORIES = [
  'general', 'flutter', 'firebase', 'react', 'nextjs', 'nodejs', 'mongodb',
  'interview', 'career', 'architecture', 'devops', 'algorithms', 'snippets', 'resources',
]

const DIFFICULTIES = ['beginner', 'intermediate', 'advanced']

// ── Learning Entry Form ───────────────────────────────────────────────────────
function EntryForm({ entry, onSuccess }: { entry?: LearningEntry; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const [tagsInput, setTagsInput] = useState(entry?.tags.join(', ') ?? '')

  const form = useForm<LearningEntryInput>({
    resolver: zodResolver(learningEntrySchema),
    defaultValues: entry
      ? { date: entry.date.slice(0, 10), topic: entry.topic, notes: entry.notes, category: entry.category as LearningEntryInput['category'], difficulty: entry.difficulty as LearningEntryInput['difficulty'], durationMinutes: entry.durationMinutes, tags: entry.tags, resources: [] }
      : { date: format(new Date(), 'yyyy-MM-dd'), topic: '', notes: '', category: 'other', difficulty: 'beginner', durationMinutes: 60, tags: [], resources: [] },
  })

  async function onSubmit(data: LearningEntryInput) {
    setLoading(true)
    const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean)
    try {
      const res = await fetch(entry ? `/api/learning/${entry._id}` : '/api/learning', {
        method: entry ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, tags }),
      })
      if (!res.ok) throw new Error()
      toast.success(entry ? 'Entry updated!' : 'Learning entry saved!')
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
          <FormField control={form.control} name="topic" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Topic</FormLabel><FormControl><Input placeholder="What did you learn?" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="date" render={({ field }) => (
            <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl></FormItem>
          )} />
          <FormField control={form.control} name="durationMinutes" render={({ field }) => (
            <FormItem><FormLabel>Duration (min)</FormLabel><FormControl><Input type="number" min={1} {...field} onChange={(e) => field.onChange(Number(e.target.value))} /></FormControl></FormItem>
          )} />
          <FormField control={form.control} name="category" render={({ field }) => (
            <FormItem><FormLabel>Category</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
              </Select>
            </FormItem>
          )} />
          <FormField control={form.control} name="difficulty" render={({ field }) => (
            <FormItem><FormLabel>Difficulty</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>{DIFFICULTIES.map((d) => <SelectItem key={d} value={d} className="capitalize">{d}</SelectItem>)}</SelectContent>
              </Select>
            </FormItem>
          )} />
        </div>
        <FormField control={form.control} name="notes" render={({ field }) => (
          <FormItem><FormLabel>Notes</FormLabel><FormControl><Textarea rows={5} placeholder="Key insights, code snippets, links, summaries..." {...field} /></FormControl></FormItem>
        )} />
        <div className="space-y-1">
          <label className="text-sm font-medium">Tags (comma separated)</label>
          <Input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder="hooks, state, performance" />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {entry ? 'Update entry' : 'Save entry'}
        </Button>
      </form>
    </Form>
  )
}

// ── Knowledge Note Form ───────────────────────────────────────────────────────
function NoteForm({ note, onSuccess }: { note?: KnowledgeNote; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const [tagsInput, setTagsInput] = useState(note?.tags.join(', ') ?? '')
  const [categoryInput, setCategoryInput] = useState(note?.category ?? 'general')

  const form = useForm<KnowledgeNoteInput>({
    resolver: zodResolver(knowledgeNoteSchema),
    defaultValues: note
      ? { title: note.title, content: note.content, category: note.category, tags: note.tags }
      : { title: '', content: '', category: 'general', tags: [] },
  })

  async function onSubmit(data: KnowledgeNoteInput) {
    setLoading(true)
    const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean)
    try {
      const res = await fetch(note ? `/api/knowledge/${note._id}` : '/api/knowledge', {
        method: note ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, category: categoryInput, tags }),
      })
      if (!res.ok) throw new Error()
      toast.success(note ? 'Note updated!' : 'Note saved!')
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
          <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="Flutter State Management Notes" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Category</label>
            <Select value={categoryInput} onValueChange={(v) => v && setCategoryInput(v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {KNOWLEDGE_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Tags (comma separated)</label>
            <Input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder="riverpod, state, bloc" />
          </div>
        </div>
        <FormField control={form.control} name="content" render={({ field }) => (
          <FormItem>
            <FormLabel>Content</FormLabel>
            <FormControl>
              <Textarea
                rows={10}
                placeholder={`Write your notes here...\n\nSupports markdown-style text:\n- Code snippets\n- Interview questions\n- Career advice\n- Links and resources`}
                className="font-mono text-sm"
                {...field}
              />
            </FormControl>
          </FormItem>
        )} />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {note ? 'Update note' : 'Save note'}
        </Button>
      </form>
    </Form>
  )
}

// ── Note Card ─────────────────────────────────────────────────────────────────
function NoteCard({ note, onUpdate }: { note: KnowledgeNote; onUpdate: () => void }) {
  const [editOpen, setEditOpen] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)

  async function deleteNote() {
    if (!confirm('Delete this note?')) return
    await fetch(`/api/knowledge/${note._id}`, { method: 'DELETE' })
    toast.success('Note deleted')
    onUpdate()
  }

  const categoryColor = 'bg-primary/10 text-primary'

  return (
    <>
      <Card
        className="p-4 cursor-pointer hover:border-primary/40 transition-colors group"
        onClick={() => setViewOpen(true)}
      >
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-sm leading-tight line-clamp-2 flex-1">{note.title}</h3>
          <div className="flex gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
              <DialogTrigger render={<Button variant="ghost" size="icon-xs" />}>
                <Pencil className="h-3 w-3" />
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader><DialogTitle>Edit note</DialogTitle></DialogHeader>
                <NoteForm note={note} onSuccess={() => { setEditOpen(false); onUpdate() }} />
              </DialogContent>
            </Dialog>
            <Button variant="ghost" size="icon-xs" onClick={deleteNote}>
              <Trash2 className="h-3 w-3 text-destructive" />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-2">
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${categoryColor}`}>
            {note.category}
          </span>
          {note.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="rounded-full px-2 py-0.5 text-xs bg-muted text-muted-foreground">{tag}</span>
          ))}
          {note.tags.length > 3 && <span className="text-xs text-muted-foreground">+{note.tags.length - 3}</span>}
        </div>

        {note.content && (
          <p className="text-xs text-muted-foreground line-clamp-3 font-mono whitespace-pre-line">{note.content}</p>
        )}

        <p className="text-xs text-muted-foreground mt-2">
          Updated {format(new Date(note.updatedAt), 'MMM d, yyyy')}
        </p>
      </Card>

      {/* Note viewer */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-lg">{note.title}</DialogTitle>
            <div className="flex flex-wrap gap-1.5 mt-1">
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${categoryColor}`}>
                {note.category}
              </span>
              {note.tags.map((tag) => (
                <span key={tag} className="rounded-full px-2 py-0.5 text-xs bg-muted text-muted-foreground">{tag}</span>
              ))}
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto">
            <pre className="text-sm whitespace-pre-wrap font-mono bg-muted/50 rounded-lg p-4 leading-relaxed">
              {note.content || <span className="text-muted-foreground italic">No content yet.</span>}
            </pre>
          </div>
          <div className="flex justify-between items-center pt-2 border-t text-xs text-muted-foreground">
            <span>Created {format(new Date(note.createdAt), 'MMM d, yyyy')}</span>
            <Button size="sm" variant="outline" onClick={() => { setViewOpen(false); setEditOpen(true) }}>
              <Pencil className="h-3 w-3 mr-1" /> Edit
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function LearningPage() {
  const [entries, setEntries] = useState<LearningEntry[]>([])
  const [notes, setNotes] = useState<KnowledgeNote[]>([])
  const [loadingEntries, setLoadingEntries] = useState(true)
  const [loadingNotes, setLoadingNotes] = useState(true)
  const [entryOpen, setEntryOpen] = useState(false)
  const [noteOpen, setNoteOpen] = useState(false)
  const [noteSearch, setNoteSearch] = useState('')
  const [noteCategory, setNoteCategory] = useState('all')
  const [activeTab, setActiveTab] = useState('journal')

  const fetchEntries = useCallback(async () => {
    const res = await fetch('/api/learning')
    setEntries(await res.json())
    setLoadingEntries(false)
  }, [])

  const fetchNotes = useCallback(async () => {
    const params = new URLSearchParams()
    if (noteSearch) params.set('search', noteSearch)
    if (noteCategory !== 'all') params.set('category', noteCategory)
    const res = await fetch(`/api/knowledge?${params}`)
    setNotes(await res.json())
    setLoadingNotes(false)
  }, [noteSearch, noteCategory])

  useEffect(() => { fetchEntries() }, [fetchEntries])
  useEffect(() => { if (activeTab === 'knowledge') fetchNotes() }, [activeTab, fetchNotes])

  async function deleteEntry(id: string) {
    await fetch(`/api/learning/${id}`, { method: 'DELETE' })
    toast.success('Entry deleted')
    fetchEntries()
  }

  const totalHours = Math.round(entries.reduce((sum, e) => sum + e.durationMinutes, 0) / 60)
  const uniqueTopics = new Set(entries.map((e) => e.topic)).size
  const categoryCounts = entries.reduce<Record<string, number>>((acc, e) => { acc[e.category] = (acc[e.category] ?? 0) + 1; return acc }, {})
  const topCategory = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Learning</h1>
          <p className="text-muted-foreground">Journal + personal knowledge base</p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'journal' && (
            <Dialog open={entryOpen} onOpenChange={setEntryOpen}>
              <DialogTrigger render={<Button size="sm" />}>
                <Plus className="mr-2 h-4 w-4" />Log learning
              </DialogTrigger>
              <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader><DialogTitle>What did you learn today?</DialogTitle></DialogHeader>
                <EntryForm onSuccess={() => { setEntryOpen(false); fetchEntries() }} />
              </DialogContent>
            </Dialog>
          )}
          {activeTab === 'knowledge' && (
            <Dialog open={noteOpen} onOpenChange={setNoteOpen}>
              <DialogTrigger render={<Button size="sm" />}>
                <Plus className="mr-2 h-4 w-4" />New note
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader><DialogTitle>Create knowledge note</DialogTitle></DialogHeader>
                <NoteForm onSuccess={() => { setNoteOpen(false); fetchNotes() }} />
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="p-4 text-center"><p className="text-2xl font-bold">{entries.length}</p><p className="text-xs text-muted-foreground">Journal entries</p></Card>
        <Card className="p-4 text-center"><p className="text-2xl font-bold">{totalHours}</p><p className="text-xs text-muted-foreground">Learning hours</p></Card>
        <Card className="p-4 text-center"><p className="text-2xl font-bold">{uniqueTopics}</p><p className="text-xs text-muted-foreground">Topics covered</p></Card>
        <Card className="p-4 text-center"><p className="text-2xl font-bold capitalize">{topCategory.replace('_', ' ')}</p><p className="text-xs text-muted-foreground">Top category</p></Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="journal">Journal</TabsTrigger>
          <TabsTrigger value="knowledge">Knowledge Base</TabsTrigger>
        </TabsList>

        {/* ── Journal Tab ── */}
        <TabsContent value="journal" className="mt-4">
          {loadingEntries && (
            <div className="space-y-3">{[1, 2, 3].map((i) => <Card key={i} className="h-24 animate-pulse bg-muted" />)}</div>
          )}
          {!loadingEntries && entries.length === 0 && (
            <Card className="p-12 text-center">
              <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 font-semibold">Start your learning journal</h3>
              <p className="mt-1 text-sm text-muted-foreground">Log what you learn each day to track your growth.</p>
            </Card>
          )}
          <div className="space-y-3">
            {entries.map((entry) => (
              <Card key={entry._id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-medium">{entry.topic}</h3>
                      <Badge variant="outline" className="capitalize text-xs">{entry.category.replace('_', ' ')}</Badge>
                      <Badge variant="outline" className="capitalize text-xs">{entry.difficulty}</Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
                      <span>{format(new Date(entry.date), 'MMM d, yyyy')}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{entry.durationMinutes} min</span>
                    </div>
                    {entry.notes && (
                      <p className="text-sm text-muted-foreground whitespace-pre-line line-clamp-3">{entry.notes}</p>
                    )}
                    {entry.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {entry.tags.map((tag) => (
                          <span key={tag} className="rounded-full px-2 py-0.5 text-xs bg-muted text-muted-foreground flex items-center gap-0.5">
                            <Tag className="h-2.5 w-2.5" />{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <Button variant="ghost" size="icon-xs" onClick={() => deleteEntry(entry._id)}>
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ── Knowledge Base Tab ── */}
        <TabsContent value="knowledge" className="mt-4 space-y-4">
          {/* Search + filter */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search notes, tags, content..."
                value={noteSearch}
                onChange={(e) => setNoteSearch(e.target.value)}
              />
              {noteSearch && (
                <Button variant="ghost" size="icon-xs" className="absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setNoteSearch('')}>
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
            <Select value={noteCategory} onValueChange={(v) => v && setNoteCategory(v)}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {KNOWLEDGE_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={fetchNotes} disabled={loadingNotes}>
              {loadingNotes ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Search'}
            </Button>
          </div>

          {/* Category quick-filters */}
          <div className="flex flex-wrap gap-2">
            {['all', 'flutter', 'firebase', 'interview', 'career', 'snippets', 'resources'].map((cat) => (
              <button
                key={cat}
                onClick={() => setNoteCategory(cat)}
                className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${noteCategory === cat ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loadingNotes && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => <Card key={i} className="h-36 animate-pulse bg-muted" />)}
            </div>
          )}

          {!loadingNotes && notes.length === 0 && (
            <Card className="p-12 text-center">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 font-semibold">No notes yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Save Flutter notes, Firebase docs, interview questions, career advice, and learning resources here.
              </p>
              <Button size="sm" className="mt-4" onClick={() => setNoteOpen(true)}>
                <Plus className="mr-2 h-4 w-4" /> Create your first note
              </Button>
            </Card>
          )}

          {!loadingNotes && notes.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {notes.map((note) => (
                <NoteCard key={note._id} note={note} onUpdate={fetchNotes} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
