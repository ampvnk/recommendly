'use client'
import { useState } from 'react'
import { X, Trash2, AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { RecommendationList } from '@/types'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { containsProfanity, PROFANITY_MESSAGE } from '@/lib/profanity'

export default function EditListModal({ list, onClose, onDeleted, onSaved }: {
  list: RecommendationList
  onClose: () => void
  onDeleted: () => void
  onSaved: (patch: { title: string; description: string | null }) => void
}) {
  const [title, setTitle] = useState(list.title)
  const [description, setDescription] = useState(list.description ?? '')
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState('')

  const recCount = list.recommendations?.length ?? 0

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    // List titles/notes are public (on /r and /u pages) — keep them clean
    if (containsProfanity(title) || containsProfanity(description)) return setError(PROFANITY_MESSAGE)
    setLoading(true)
    setError('')
    const supabase = createClient()
    const patch = { title: title.trim(), description: description.trim() || null }
    const { error } = await supabase.from('recommendation_lists').update(patch).eq('id', list.id)
    if (error) {
      setError('Failed to save changes.')
      setLoading(false)
    } else {
      onSaved(patch)
      onClose()
    }
  }

  async function handleDelete() {
    setDeleting(true)
    setError('')
    const supabase = createClient()
    // Cascade in the DB removes the list's recommendations
    const { error } = await supabase.from('recommendation_lists').delete().eq('id', list.id)
    if (error) {
      setError('Failed to delete the list.')
      setDeleting(false)
    } else {
      onDeleted()
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="frost-strong rounded-3xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden shadow-2xl shadow-black/50 animate-pop-in" onClick={e => e.stopPropagation()}>
        {/* Fixed header — stays put while the form scrolls */}
        <div className="shrink-0 flex items-center justify-between px-6 pt-6 pb-5">
          <h2 className="text-lg font-bold text-white">Edit list</h2>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white transition-colors" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto modal-scroll px-6 pb-6">
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <Input
            id="edit_title" label="List name"
            value={title} onChange={e => setTitle(e.target.value)} required
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit_desc" className="text-sm font-medium text-slate-300">
              Message for recommenders (optional)
            </label>
            <textarea
              id="edit_desc" rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="e.g. Horror movies only..."
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-all resize-none"
            />
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <div className="flex gap-3">
            <Button type="button" variant="ghost" onClick={onClose} className="flex-1">Cancel</Button>
            <Button type="submit" loading={loading} className="flex-1">Save</Button>
          </div>
        </form>

        {/* Danger zone */}
        <div className="mt-6 pt-5 border-t border-white/8">
          {!confirmDelete ? (
            <button
              onClick={() => setConfirmDelete(true)}
              className="flex items-center gap-2 text-sm text-red-400/70 hover:text-red-400 transition-colors"
            >
              <Trash2 className="w-4 h-4" /> Delete this list
            </button>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-red-500/8 border border-red-500/20">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-slate-300 leading-relaxed">
                  This permanently deletes the list
                  {recCount > 0 && <> and all <strong className="text-red-300">{recCount} recommendation{recCount !== 1 ? 's' : ''}</strong> in it</>}.
                  The share link stops working. This cannot be undone.
                </p>
              </div>
              <div className="flex gap-3">
                <Button type="button" variant="ghost" onClick={() => setConfirmDelete(false)} className="flex-1">Keep it</Button>
                <Button type="button" variant="danger" loading={deleting} onClick={handleDelete} className="flex-1">
                  <Trash2 className="w-4 h-4" /> Delete forever
                </Button>
              </div>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  )
}
