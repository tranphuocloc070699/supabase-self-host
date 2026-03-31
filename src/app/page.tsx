'use client'

import { createClient } from '@/src/utils/supabase.client'
import { useEffect, useState } from 'react'
import { Button } from '@/src/components/ui/button'
import { Input } from '@/src/components/ui/input'
import { Checkbox } from '@/src/components/ui/checkbox'
import { Label } from '@/src/components/ui/label'
import { Pencil, Trash2, Check, X, Plus, Globe, Lock } from 'lucide-react'
import { Note } from "@/src/models/supbabase.type"
import type { JwtHeader, JwtPayload } from "@supabase/auth-js/src/lib/types"

interface IClaims {
  claims: JwtPayload
  header: JwtHeader
  signature: Uint8Array
}

export default function Page() {
  const [notes, setNotes] = useState<Note[]>([])
  const [claims, setClaims] = useState<IClaims | null>(null)
  const [newTitle, setNewTitle] = useState('')
  const [isPublic, setIsPublic] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editingTitle, setEditingTitle] = useState('')
  const [editingPublic, setEditingPublic] = useState(false)
  const supabase = createClient()

  // READ
  useEffect(() => {
    async function getData() {
      try {
        const response = await supabase
        .from('notes')
        .select()
        .order('created_at', { ascending: false })
        setNotes(response.data ?? [])
      } catch (e) {
        console.error("Fetch note error:" + e)
      }
    }

    async function getClaims() {
      const { data } = await supabase.auth.getClaims()
      setClaims(data)
    }

    getClaims()
    getData()
  }, [])

  // CREATE
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title || !claims?.claims?.sub) return

    const { data, error } = await supabase
    .from('notes')
    .insert({
      title,
      user_id: claims.claims.sub,
      is_public: isPublic
    })
    .select()
    .single()

    if (!error && data) {
      setNotes((prev) => [data, ...prev])
      setNewTitle('')
      setIsPublic(false)
    }
  }



  // UPDATE
  const handleUpdate = async (id: number) => {
    const title = editingTitle.trim()
    if (!title) return

    const { data, error } = await supabase
    .from('notes')
    .update({
      title,
      is_public: editingPublic
    })
    .eq('id', id)
    .select()
    .single()



    if (!error && data) {
      setNotes((prev) => prev.map((n) => (n.id === id ? data : n)))
    }

    setEditingId(null)
  }

  // DELETE
  const handleDelete = async (id: number) => {
    const { error } = await supabase.from('notes').delete().eq('id', id)
    if (!error) setNotes((prev) => prev.filter((n) => n.id !== id))
  }

  return (
      <div className="max-w-lg mx-auto py-12 px-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Notes</h1>
          {claims && (
              <span className="text-sm text-muted-foreground">
            {claims.claims.email}
          </span>
          )}
        </div>

        {/* Create Form */}
        {claims ? (
            <form onSubmit={handleAdd} className="space-y-3 mb-6">
              <Input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Add a note…"
              />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox
                      id="public"
                      checked={isPublic}
                      onCheckedChange={(checked) => setIsPublic(checked === true)}
                  />
                  <Label
                      htmlFor="public"
                      className="text-sm flex items-center gap-1 cursor-pointer"
                  >
                    {isPublic ? (
                        <>
                          <Globe className="w-3 h-3" />
                          Public
                        </>
                    ) : (
                        <>
                          <Lock className="w-3 h-3" />
                          Private
                        </>
                    )}
                  </Label>
                </div>
                <Button type="submit" size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </div>
            </form>
        ) : (
            <p className="text-center text-sm text-muted-foreground py-4">
              Please sign in to create notes
            </p>
        )}

        {/* Notes List */}
        <ul className="space-y-2">
          {notes.map((note) => (
              <li
                  key={note.id}
                  className="flex items-center gap-2 p-3 rounded-lg border bg-card"
              >
                {editingId === note.id ? (
                    <>
                      <div className="flex-1 space-y-2">
                        <Input
                            autoFocus
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleUpdate(note.id)
                              if (e.key === 'Escape') setEditingId(null)
                            }}
                            className="h-7 text-sm"
                        />
                        <div className="flex items-center gap-2">
                          <Checkbox
                              id={`edit-public-${note.id}`}
                              checked={editingPublic}
                              onCheckedChange={(checked) => setEditingPublic(checked === true)}
                          />
                          <Label
                              htmlFor={`edit-public-${note.id}`}
                              className="text-xs cursor-pointer"
                          >
                            Public
                          </Label>
                        </div>
                      </div>
                      <Button
                          variant="ghost"
                          size="icon"
                          className="shrink-0"
                          onClick={() => handleUpdate(note.id)}
                      >
                        <Check className="w-4 h-4 text-green-500" />
                      </Button>
                      <Button
                          variant="ghost"
                          size="icon"
                          className="shrink-0"
                          onClick={() => setEditingId(null)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </>
                ) : (
                    <>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{note.title}</span>
                          {note.is_public ? (
                              <Globe className="w-3 h-3 text-muted-foreground" />
                          ) : (
                              <Lock className="w-3 h-3 text-muted-foreground" />
                          )}
                        </div>
                        {note.created_at && (
                            <span className="text-xs text-muted-foreground">
                      {new Date(note.created_at).toLocaleDateString()}
                    </span>
                        )}
                      </div>
                      {claims?.claims?.sub === note.user_id && (
                          <>
                            {
                                claims?.claims?.can_edit &&  <Button
																		variant="ghost"
																		size="icon"
																		className="shrink-0"
																		onClick={() => {
                                      setEditingId(note.id)
                                      setEditingTitle(note.title as string)
                                      setEditingPublic(note.is_public)
                                    }}
																>
																	<Pencil className="w-4 h-4" />
																</Button>
                            }
                            {
                                claims?.claims?.can_delete && <Button
																		variant="ghost"
																		size="icon"
																		className="shrink-0"
																		onClick={() => handleDelete(note.id)}
																>
																	<Trash2 className="w-4 h-4 text-destructive" />
																</Button>
                            }


                          </>
                      )}
                    </>
                )}
              </li>
          ))}

          {notes.length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-8">
                {claims ? 'No notes yet.' : 'Sign in to see your notes.'}
              </p>
          )}
        </ul>
      </div>
  )
}