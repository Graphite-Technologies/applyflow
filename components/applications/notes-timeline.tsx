'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { useAppStore } from '@/lib/store'
import type { Application } from '@/lib/types'

export function NotesTimeline({ application }: { application: Application }) {
  const { addNote, deleteNote } = useAppStore()
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const notes = [...application.notes].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const content = draft.trim()
    if (!content) {
      setError('Write a note before adding it.')
      return
    }
    addNote(application.id, content)
    setDraft('')
    setError('')
    toast.success('Note added')
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <Field data-invalid={!!error || undefined}>
          <FieldLabel htmlFor="note-draft">Add a note</FieldLabel>
          <Textarea
            id="note-draft"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value)
              if (error) setError('')
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.nativeEvent.isComposing && e.keyCode !== 229) submit(e)
            }}
            placeholder="Spoke with the recruiter, next steps…"
            className="min-h-20"
            aria-invalid={!!error}
            maxLength={2000}
          />
          <FieldError>{error}</FieldError>
        </Field>
        <Button type="submit" size="sm" className="self-end">
          <Plus />
          Add note
        </Button>
      </form>

      {notes.length === 0 ? (
        <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          No notes yet. Log recruiter calls, impressions and next steps here.
        </p>
      ) : (
        <ol className="relative flex flex-col gap-5 border-l pl-5">
          {notes.map((note) => (
            <li key={note.id} className="relative flex flex-col gap-1">
              <span className="absolute top-1.5 -left-[25px] size-2.5 rounded-full border-2 border-card bg-primary" aria-hidden="true" />
              <div className="flex items-center justify-between gap-2">
                <time dateTime={note.createdAt} className="text-xs text-muted-foreground">
                  {format(parseISO(note.createdAt), 'd MMM yyyy, h:mm a')}
                </time>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Delete note"
                  onClick={() => {
                    deleteNote(application.id, note.id)
                    toast.success('Note deleted')
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
              <p className="text-sm leading-relaxed whitespace-pre-line text-foreground">{note.content}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
