'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Placeholder from '@tiptap/extension-placeholder'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import {
  Plus,
  Search,
  Pin,
  Trash2,
  Bold,
  Italic,
  UnderlineIcon,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  FileText,
  ChevronLeft,
  Check,
  Loader2,
} from 'lucide-react'
import { format } from 'date-fns'

interface Note {
  _id: string
  title: string
  content: string
  isPinned: boolean
  color: string
  createdAt: string
  updatedAt: string
}

const COLOR_MAP: Record<string, string> = {
  default: 'bg-card',
  yellow: 'bg-yellow-50 dark:bg-yellow-950/30',
  green: 'bg-green-50 dark:bg-green-950/30',
  blue: 'bg-blue-50 dark:bg-blue-950/30',
  pink: 'bg-pink-50 dark:bg-pink-950/30',
}

const COLOR_DOT: Record<string, string> = {
  default: 'bg-muted-foreground/40',
  yellow: 'bg-yellow-400',
  green: 'bg-green-400',
  blue: 'bg-blue-400',
  pink: 'bg-pink-400',
}

function Toolbar({ editor }: { editor: ReturnType<typeof useEditor> }) {
  if (!editor) return null

  const btn = (active: boolean, onClick: () => void, Icon: React.ElementType, title: string) => (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => { e.preventDefault(); onClick() }}
      className={cn(
        'rounded p-1.5 transition-colors',
        active ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground hover:text-foreground'
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  )

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-border px-4 py-1.5">
      {btn(editor.isActive('bold'), () => editor.chain().focus().toggleBold().run(), Bold, 'Bold')}
      {btn(editor.isActive('italic'), () => editor.chain().focus().toggleItalic().run(), Italic, 'Italic')}
      {btn(editor.isActive('underline'), () => editor.chain().focus().toggleUnderline().run(), UnderlineIcon, 'Underline')}
      <div className="mx-1 h-4 w-px bg-border" />
      {btn(editor.isActive('heading', { level: 1 }), () => editor.chain().focus().toggleHeading({ level: 1 }).run(), Heading1, 'Heading 1')}
      {btn(editor.isActive('heading', { level: 2 }), () => editor.chain().focus().toggleHeading({ level: 2 }).run(), Heading2, 'Heading 2')}
      <div className="mx-1 h-4 w-px bg-border" />
      {btn(editor.isActive('bulletList'), () => editor.chain().focus().toggleBulletList().run(), List, 'Bullet list')}
      {btn(editor.isActive('orderedList'), () => editor.chain().focus().toggleOrderedList().run(), ListOrdered, 'Ordered list')}
    </div>
  )
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([])
  const [selected, setSelected] = useState<Note | null>(null)
  const [search, setSearch] = useState('')
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [showList, setShowList] = useState(true)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const titleRef = useRef<HTMLInputElement>(null)

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({ placeholder: 'Start writing…' }),
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'tiptap-content min-h-[calc(100vh-260px)] px-8 py-6 focus:outline-none',
      },
    },
    onUpdate: ({ editor }) => {
      if (!selected) return
      scheduleSave({ content: editor.getHTML() })
    },
  })

  const fetchNotes = useCallback(async () => {
    const params = search ? `?search=${encodeURIComponent(search)}` : ''
    const res = await fetch(`/api/notes${params}`)
    if (res.ok) setNotes(await res.json())
  }, [search])

  useEffect(() => { fetchNotes() }, [fetchNotes])

  function selectNote(note: Note) {
    setSelected(note)
    editor?.commands.setContent(note.content ?? '')
    setShowList(false)
    setSaveStatus('idle')
  }

  async function createNote() {
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Untitled', content: '' }),
    })
    if (!res.ok) { toast.error('Failed to create note'); return }
    const note: Note = await res.json()
    setNotes((prev) => [note, ...prev])
    selectNote(note)
    setTimeout(() => titleRef.current?.select(), 50)
  }

  function scheduleSave(patch: Partial<Note>) {
    if (!selected) return
    if (saveTimer.current) clearTimeout(saveTimer.current)
    setSaveStatus('saving')
    setSelected((prev) => prev ? { ...prev, ...patch } : prev)
    saveTimer.current = setTimeout(() => persistNote(selected._id, patch), 1500)
  }

  async function persistNote(id: string, patch: Partial<Note>) {
    const res = await fetch(`/api/notes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    })
    if (res.ok) {
      const updated: Note = await res.json()
      setNotes((prev) => prev.map((n) => n._id === id ? updated : n))
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus('idle'), 2000)
    } else {
      setSaveStatus('idle')
    }
  }

  function handleTitleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const title = e.target.value
    if (!selected) return
    setSelected((prev) => prev ? { ...prev, title } : prev)
    scheduleSave({ title })
  }

  async function togglePin(note: Note, e: React.MouseEvent) {
    e.stopPropagation()
    const res = await fetch(`/api/notes/${note._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPinned: !note.isPinned }),
    })
    if (res.ok) {
      const updated: Note = await res.json()
      setNotes((prev) => prev.map((n) => n._id === note._id ? updated : n).sort(
        (a, b) => Number(b.isPinned) - Number(a.isPinned) || new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      ))
      if (selected?._id === note._id) setSelected(updated)
    }
  }

  async function deleteNote(note: Note, e: React.MouseEvent) {
    e.stopPropagation()
    if (!confirm('Delete this note?')) return
    const res = await fetch(`/api/notes/${note._id}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('Note deleted')
      setNotes((prev) => prev.filter((n) => n._id !== note._id))
      if (selected?._id === note._id) { setSelected(null); editor?.commands.setContent(''); setShowList(true) }
    }
  }

  function setColor(color: string) {
    if (!selected) return
    persistNote(selected._id, { color })
    setSelected((prev) => prev ? { ...prev, color } : prev)
    setNotes((prev) => prev.map((n) => n._id === selected._id ? { ...n, color } : n))
  }

  const pinned = notes.filter((n) => n.isPinned)
  const unpinned = notes.filter((n) => !n.isPinned)

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden -mx-6 -my-6">
      {/* ── Note list panel ── */}
      <aside className={cn(
        'flex w-72 shrink-0 flex-col border-r border-border bg-background',
        'lg:flex',
        showList ? 'flex' : 'hidden'
      )}>
        {/* Header */}
        <div className="flex h-14 items-center justify-between gap-2 border-b border-border px-4">
          <h1 className="font-semibold">Notes</h1>
          <Button size="sm" onClick={createNote}>
            <Plus className="mr-1 h-3.5 w-3.5" /> New
          </Button>
        </div>

        {/* Search */}
        <div className="relative px-3 py-2">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            className="pl-8 h-8 text-sm"
            placeholder="Search notes…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <ScrollArea className="flex-1">
          {notes.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 py-16 px-4 text-center">
              <FileText className="h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No notes yet. Create your first note.</p>
            </div>
          )}

          {pinned.length > 0 && (
            <div className="px-3 pb-1 pt-3">
              <p className="mb-1 text-xs font-medium text-muted-foreground uppercase tracking-wider px-1">Pinned</p>
              {pinned.map((note) => <NoteListItem key={note._id} note={note} selected={selected} onSelect={selectNote} onPin={togglePin} onDelete={deleteNote} />)}
            </div>
          )}

          {unpinned.length > 0 && (
            <div className="px-3 pb-3 pt-2">
              {pinned.length > 0 && <p className="mb-1 text-xs font-medium text-muted-foreground uppercase tracking-wider px-1">All notes</p>}
              {unpinned.map((note) => <NoteListItem key={note._id} note={note} selected={selected} onSelect={selectNote} onPin={togglePin} onDelete={deleteNote} />)}
            </div>
          )}
        </ScrollArea>
      </aside>

      {/* ── Editor panel ── */}
      <div className={cn(
        'flex flex-1 flex-col bg-background',
        !showList ? 'flex' : 'hidden lg:flex'
      )}>
        {selected ? (
          <>
            {/* Editor top bar */}
            <div className="flex h-14 items-center gap-3 border-b border-border px-4">
              <Button variant="ghost" size="icon" className="lg:hidden shrink-0" onClick={() => setShowList(true)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <input
                ref={titleRef}
                value={selected.title}
                onChange={handleTitleChange}
                placeholder="Untitled"
                className="flex-1 bg-transparent text-lg font-semibold focus:outline-none placeholder:text-muted-foreground/50"
              />

              {/* Save status */}
              <span className="text-xs text-muted-foreground shrink-0 flex items-center gap-1">
                {saveStatus === 'saving' && <><Loader2 className="h-3 w-3 animate-spin" /> Saving</>}
                {saveStatus === 'saved' && <><Check className="h-3 w-3 text-green-500" /> Saved</>}
              </span>

              {/* Color picker */}
              <div className="flex items-center gap-1 shrink-0">
                {Object.keys(COLOR_DOT).map((c) => (
                  <button
                    key={c}
                    type="button"
                    title={c}
                    onClick={() => setColor(c)}
                    className={cn(
                      'h-4 w-4 rounded-full transition-transform hover:scale-110',
                      COLOR_DOT[c],
                      selected.color === c && 'ring-2 ring-offset-1 ring-primary'
                    )}
                  />
                ))}
              </div>

              {/* Pin */}
              <Button
                variant="ghost"
                size="icon"
                title={selected.isPinned ? 'Unpin' : 'Pin'}
                onClick={(e) => togglePin(selected, e)}
              >
                <Pin className={cn('h-4 w-4', selected.isPinned && 'fill-primary text-primary')} />
              </Button>

              {/* Delete */}
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => deleteNote(selected, e)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>

            <Toolbar editor={editor} />

            {/* Editor body */}
            <div className={cn('flex-1 overflow-y-auto', COLOR_MAP[selected.color ?? 'default'])}>
              <EditorContent editor={editor} />
            </div>

            {/* Footer */}
            <div className="border-t border-border px-4 py-1.5 text-xs text-muted-foreground">
              Last edited {format(new Date(selected.updatedAt), 'MMM d, yyyy · h:mm a')}
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center px-6">
            <FileText className="h-16 w-16 text-muted-foreground/20" />
            <div>
              <h2 className="font-semibold text-lg">No note selected</h2>
              <p className="text-sm text-muted-foreground mt-1">Select a note from the list or create a new one.</p>
            </div>
            <Button onClick={createNote}>
              <Plus className="mr-2 h-4 w-4" /> Create a note
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

function NoteListItem({
  note,
  selected,
  onSelect,
  onPin,
  onDelete,
}: {
  note: Note
  selected: Note | null
  onSelect: (n: Note) => void
  onPin: (n: Note, e: React.MouseEvent) => void
  onDelete: (n: Note, e: React.MouseEvent) => void
}) {
  const isActive = selected?._id === note._id
  const colorDot = COLOR_DOT[note.color] ?? COLOR_DOT.default

  return (
    <button
      type="button"
      onClick={() => onSelect(note)}
      className={cn(
        'group w-full rounded-lg px-3 py-2.5 text-left transition-colors',
        isActive ? 'bg-primary/10 text-foreground' : 'hover:bg-muted/60 text-foreground'
      )}
    >
      <div className="flex items-center gap-2 mb-0.5">
        <span className={cn('h-2 w-2 shrink-0 rounded-full', colorDot)} />
        <span className="flex-1 truncate text-sm font-medium">
          {note.title || 'Untitled'}
        </span>
        <div className="flex shrink-0 gap-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <span
            role="button"
            onClick={(e) => onPin(note, e)}
            className="rounded p-0.5 hover:bg-muted"
            title={note.isPinned ? 'Unpin' : 'Pin'}
          >
            <Pin className={cn('h-3 w-3', note.isPinned ? 'fill-primary text-primary' : 'text-muted-foreground')} />
          </span>
          <span
            role="button"
            onClick={(e) => onDelete(note, e)}
            className="rounded p-0.5 hover:bg-muted"
            title="Delete"
          >
            <Trash2 className="h-3 w-3 text-destructive" />
          </span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground truncate pl-4">
        {format(new Date(note.updatedAt), 'MMM d, yyyy')}
      </p>
    </button>
  )
}
