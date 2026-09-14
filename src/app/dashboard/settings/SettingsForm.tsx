'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  User, Mail, Lock, Image as ImageIcon, Link as LinkIcon, Globe, Check,
  AlertCircle, Camera, Loader2, Trash2, ShieldAlert, Sparkles, BellRing,
  BellOff, EyeOff, BookMarked } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Profile, SocialLinks, Favorites } from '@/types'
import CountrySelect from '@/components/ui/CountrySelect'
import { GENRES, CATEGORY_META } from '@/lib/categories'
import { isAtLeastMinAge, maxBirthDate } from '@/lib/utils'
import { usernameHasProfanity, containsProfanity, PROFANITY_MESSAGE } from '@/lib/profanity'
import Input from '@/components/ui/Input'
import Avatar from '@/components/ui/Avatar'
import XIcon from '@/components/ui/XIcon'
import { InstagramIcon, TikTokIcon, GitHubIcon } from '@/components/ui/BrandIcons'
import Button from '@/components/ui/Button'
import { cn, safeHttpUrl } from '@/lib/utils'

// SocialLinks is imported from @/types, no need to redefine

type Toast = { type: 'success' | 'error'; message: string }

type TabKey = 'profile' | 'photo' | 'taste' | 'social' | 'notifications' | 'email' | 'password' | 'danger'

const TABS: { key: TabKey; label: string; icon: React.ElementType; desc: string }[] = [
  { key: 'profile',  label: 'Personal info',   icon: User,      desc: 'Name, username, country, bio' },
  { key: 'photo',    label: 'Profile photo',   icon: Camera,    desc: 'Upload or remove your photo' },
  { key: 'taste',    label: 'Taste',           icon: Sparkles,  desc: 'Genres & favorites on your profile' },
  { key: 'social',   label: 'Social links',    icon: LinkIcon,  desc: 'X, Instagram, TikTok, GitHub, website' },
  { key: 'notifications', label: 'Notifications', icon: BellRing, desc: 'Daily digest of new recommendations' },
  { key: 'email',    label: 'Email',           icon: Mail,      desc: 'Change your email address' },
  { key: 'password', label: 'Password',        icon: Lock,      desc: 'Change your password' },
  { key: 'danger',   label: 'Delete account',  icon: ShieldAlert, desc: 'Permanently remove everything' },
]

const DANGER = 'var(--cat-games)'

const GENRE_GROUPS = [
  { key: 'movie_genres'  as const, label: 'Movie genres',  accent: CATEGORY_META.movies.accent, options: GENRES.movies },
  { key: 'series_genres' as const, label: 'Series genres', accent: CATEGORY_META.series.accent, options: GENRES.series },
  { key: 'music_genres'  as const, label: 'Music genres',  accent: CATEGORY_META.music.accent,  options: GENRES.music  },
  { key: 'book_genres'   as const, label: 'Book genres',   accent: CATEGORY_META.books.accent,  options: GENRES.books  },
]

function Section({ title, icon: Icon, danger = false, className = '', children }: {
  title: string; icon: React.ElementType; danger?: boolean; className?: string; children: React.ReactNode
}) {
  return (
    <div className={`frost-strong rounded-card overflow-hidden ${className}`}>
      <div className="flex items-center gap-2.5 px-4 sm:px-6 py-4 border-b border-line">
        <Icon className="w-4 h-4 flex-shrink-0" style={{ color: danger ? DANGER : 'var(--ink-3)' }} />
        <h2 className="text-sm font-black" style={{ color: danger ? DANGER : 'var(--ink)' }}>{title}</h2>
      </div>
      <div className="px-4 py-4 sm:px-6 sm:py-5">{children}</div>
    </div>
  )
}

function ToastMsg({ toast }: { toast: Toast }) {
  return (
    <div
      className="flex items-center gap-2 text-sm px-4 py-2.5 rounded-ui border"
      style={{
        background: `color-mix(in srgb, ${toast.type === 'success' ? 'var(--cat-music)' : DANGER} 12%, transparent)`,
        borderColor: `color-mix(in srgb, ${toast.type === 'success' ? 'var(--cat-music)' : DANGER} 32%, transparent)`,
        color: toast.type === 'success' ? 'var(--cat-music)' : DANGER,
      }}
    >
      {toast.type === 'success' ? <Check className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
      {toast.message}
    </div>
  )
}

export default function SettingsForm({ profile, email }: { profile: Profile; email: string }) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  // Active settings section
  const [activeTab, setActiveTab] = useState<TabKey>('profile')

  // Profile fields
  const [displayName, setDisplayName] = useState(profile.display_name ?? '')
  const [username, setUsername] = useState(profile.username)
  const [bio, setBio] = useState(profile.bio ?? '')
  const [country, setCountry] = useState(profile.country ?? 'US')
  const [birthDate, setBirthDate] = useState(profile.birth_date ?? '')
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? '')
  const [avatarPreview, setAvatarPreview] = useState<string | null>(profile.avatar_url ?? null)

  // Social links
  const [social, setSocial] = useState<SocialLinks>({
    twitter: profile.social_links?.twitter ?? '',
    instagram: profile.social_links?.instagram ?? '',
    tiktok: profile.social_links?.tiktok ?? '',
    github: profile.social_links?.github ?? '',
    website: profile.social_links?.website ?? '',
  })

  // Email & password
  const [newEmail, setNewEmail] = useState(email)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // Loading & toast states
  const [profileLoading, setProfileLoading] = useState(false)
  const [avatarLoading, setAvatarLoading] = useState(false)
  const [emailLoading, setEmailLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)

  const [profileToast, setProfileToast] = useState<Toast | null>(null)
  const [avatarToast, setAvatarToast] = useState<Toast | null>(null)
  const [emailToast, setEmailToast] = useState<Toast | null>(null)
  const [passwordToast, setPasswordToast] = useState<Toast | null>(null)
  const [digestToast, setDigestToast] = useState<Toast | null>(null)

  // Search-engine visibility opt-out (migration 024). Defaults to true so the
  // switch degrades to "on" until that migration has run.
  const [indexable, setIndexable] = useState(profile.profile_indexable ?? true)
  const [indexableSaving, setIndexableSaving] = useState(false)
  const [indexableToast, setIndexableToast] = useState<Toast | null>(null)
  async function toggleIndexable() {
    const next = !indexable
    setIndexableSaving(true)
    const supabase = createClient()
    const { error } = await supabase.from('profiles').update({ profile_indexable: next }).eq('id', profile.id)
    setIndexableSaving(false)
    if (error) {
      showToast(setIndexableToast, { type: 'error', message: 'Could not save. Try again.' })
      return
    }
    setIndexable(next)
    showToast(setIndexableToast, {
      type: 'success',
      message: next
        ? 'Your profile can appear in search engines.'
        : 'Your profile is hidden from search engines. It stays reachable by link.',
    })
  }

  // Public library opt-in (migration 027). Defaults to false so the switch
  // degrades to "off" until that migration has run — and off is the safe way
  // round for something that publishes what you have actually watched.
  const [libraryPublic, setLibraryPublic] = useState(profile.library_public ?? false)
  const [librarySaving, setLibrarySaving] = useState(false)
  const [libraryToast, setLibraryToast] = useState<Toast | null>(null)
  async function toggleLibraryPublic() {
    const next = !libraryPublic
    setLibrarySaving(true)
    const supabase = createClient()
    const { error } = await supabase.from('profiles').update({ library_public: next }).eq('id', profile.id)
    setLibrarySaving(false)
    if (error) {
      showToast(setLibraryToast, { type: 'error', message: 'Could not save. Try again.' })
      return
    }
    setLibraryPublic(next)
    showToast(setLibraryToast, {
      type: 'success',
      message: next
        ? 'Your library is on your public profile.'
        : 'Your library is private again.',
    })
  }

  // Daily digest opt-in/out (migration 020)
  const [digest, setDigest] = useState(profile.email_digest ?? true)
  const [digestSaving, setDigestSaving] = useState(false)

  function showToast(set: (t: Toast | null) => void, toast: Toast) {
    set(toast)
    setTimeout(() => set(null), 4000)
  }

  async function toggleDigest() {
    const next = !digest
    setDigestSaving(true)
    const supabase = createClient()
    const { error } = await supabase.from('profiles').update({ email_digest: next }).eq('id', profile.id)
    setDigestSaving(false)
    if (error) {
      showToast(setDigestToast, { type: 'error', message: 'Could not save. Try again.' })
    } else {
      setDigest(next)
      showToast(setDigestToast, { type: 'success', message: next ? 'Daily digest is on.' : 'Daily digest turned off.' })
    }
  }

  // ── Avatar upload ──────────────────────────────────────────────
  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      showToast(setAvatarToast, { type: 'error', message: 'Photo must be smaller than 2 MB.' })
      return
    }
    // Only real image types — the extension is derived from the MIME, never
    // from the attacker-controlled filename, so nobody can host .html/.svg here.
    const ALLOWED: Record<string, string> = {
      'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif',
    }
    const ext = ALLOWED[file.type]
    if (!ext) {
      showToast(setAvatarToast, { type: 'error', message: 'Please choose a JPG, PNG, WebP or GIF image.' })
      return
    }

    setAvatarLoading(true)
    const preview = URL.createObjectURL(file)
    setAvatarPreview(preview)

    const supabase = createClient()
    // Path: {userId}/avatar.{ext} — user ID as folder so RLS policy works
    const path = `${profile.id}/avatar.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true, contentType: file.type })

    if (uploadError) {
      showToast(setAvatarToast, { type: 'error', message: 'Upload failed. Check your Supabase Storage bucket.' })
      setAvatarLoading(false)
      return
    }

    const { data } = supabase.storage.from('avatars').getPublicUrl(path)
    // Cache bust so the new image shows immediately
    const url = `${data.publicUrl}?t=${Date.now()}`
    setAvatarUrl(url)
    setAvatarPreview(url)

    await supabase.from('profiles').update({ avatar_url: url }).eq('id', profile.id)
    showToast(setAvatarToast, { type: 'success', message: 'Profile photo updated!' })
    setAvatarLoading(false)
    router.refresh()
  }

  // ── Avatar remove ──────────────────────────────────────────────
  async function handleAvatarRemove() {
    setAvatarLoading(true)
    const supabase = createClient()

    // Remove all files in the user's avatar folder
    const { data: files } = await supabase.storage.from('avatars').list(profile.id)
    if (files && files.length > 0) {
      await supabase.storage.from('avatars').remove(files.map(f => `${profile.id}/${f.name}`))
    }

    const { error } = await supabase.from('profiles').update({ avatar_url: null }).eq('id', profile.id)
    if (error) {
      showToast(setAvatarToast, { type: 'error', message: error.message })
    } else {
      setAvatarUrl('')
      setAvatarPreview(null)
      if (fileRef.current) fileRef.current.value = ''
      showToast(setAvatarToast, { type: 'success', message: 'Photo removed. Using your generated avatar.' })
      router.refresh()
    }
    setAvatarLoading(false)
  }

  // ── Account deletion ───────────────────────────────────────────
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteToast, setDeleteToast] = useState<Toast | null>(null)

  async function handleDeleteAccount(e: React.FormEvent) {
    e.preventDefault()
    if (deleteConfirm !== profile.username) {
      return showToast(setDeleteToast, { type: 'error', message: 'Type your username exactly to confirm.' })
    }
    setDeleteLoading(true)
    const supabase = createClient()

    // Clean up uploaded avatar files first
    const { data: files } = await supabase.storage.from('avatars').list(profile.id)
    if (files && files.length > 0) {
      await supabase.storage.from('avatars').remove(files.map(f => `${profile.id}/${f.name}`))
    }

    const { error } = await supabase.rpc('delete_user')
    if (error) {
      showToast(setDeleteToast, { type: 'error', message: error.message })
      setDeleteLoading(false)
      return
    }
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  // ── Taste / favorites ──────────────────────────────────────────
  const [favorites, setFavorites] = useState<Favorites>(profile.favorites ?? {})
  const [tasteLoading, setTasteLoading] = useState(false)
  const [tasteToast, setTasteToast] = useState<Toast | null>(null)

  function toggleGenre(group: keyof Favorites, genre: string) {
    setFavorites(prev => {
      const list = (prev[group] as string[] | undefined) ?? []
      const next = list.includes(genre) ? list.filter(g => g !== genre) : [...list, genre]
      return { ...prev, [group]: next }
    })
  }

  async function handleTasteSave(e: React.FormEvent) {
    e.preventDefault()
    setTasteLoading(true)
    const supabase = createClient()
    const { error } = await supabase.from('profiles').update({ favorites }).eq('id', profile.id)
    if (error) {
      showToast(setTasteToast, { type: 'error', message: error.message })
    } else {
      showToast(setTasteToast, { type: 'success', message: 'Taste saved and visible on your public profile!' })
      router.refresh()
    }
    setTasteLoading(false)
  }

  // ── Profile save ───────────────────────────────────────────────
  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault()
    if (username.length < 3) return showToast(setProfileToast, { type: 'error', message: 'Username must be at least 3 characters.' })
    if (!/^[a-z0-9_]+$/.test(username)) return showToast(setProfileToast, { type: 'error', message: 'Username: only lowercase letters, numbers and _' })
    if (usernameHasProfanity(username)) return showToast(setProfileToast, { type: 'error', message: 'This username isn’t allowed. Pick something else.' })
    if (containsProfanity(displayName) || containsProfanity(bio)) return showToast(setProfileToast, { type: 'error', message: PROFANITY_MESSAGE })
    // Age gate: the consent model (and our Terms) require 16+ — no clearing, no underage dates.
    if (!birthDate) return showToast(setProfileToast, { type: 'error', message: 'Enter your birth date. Recommendly is for ages 16 and up.' })
    if (!isAtLeastMinAge(birthDate)) return showToast(setProfileToast, { type: 'error', message: 'You must be at least 16 years old to use Recommendly.' })

    setProfileLoading(true)
    const supabase = createClient()

    if (username !== profile.username) {
      const { data: existing } = await supabase
        .from('public_profiles').select('id').eq('username', username).maybeSingle()
      if (existing) {
        showToast(setProfileToast, { type: 'error', message: 'This username is already taken.' })
        setProfileLoading(false)
        return
      }
    }

    // Try full update first (all columns)
    let { error } = await supabase
      .from('profiles')
      .update({
        display_name: displayName || null,
        username,
        bio: bio || null,
        social_links: { ...social, website: safeHttpUrl(social.website) ?? '' },
        country,
        birth_date: birthDate,
      })
      .eq('id', profile.id)

    // If failed (e.g. missing columns from migration), try base fields only
    if (error) {
      const fallback = await supabase
        .from('profiles')
        .update({
          display_name: displayName || null,
          username,
          bio: bio || null,
        })
        .eq('id', profile.id)
      error = fallback.error
    }

    if (error) {
      showToast(setProfileToast, { type: 'error', message: error.message })
    } else {
      showToast(setProfileToast, { type: 'success', message: 'Profile saved!' })
      router.refresh()
    }
    setProfileLoading(false)
  }

  // ── Email change ───────────────────────────────────────────────
  async function handleEmailChange(e: React.FormEvent) {
    e.preventDefault()
    if (newEmail === email) return showToast(setEmailToast, { type: 'error', message: 'Enter a new email address.' })
    setEmailLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser(
      { email: newEmail },
      { emailRedirectTo: `${window.location.origin}/dashboard/settings` }
    )
    if (error) {
      showToast(setEmailToast, { type: 'error', message: error.message })
    } else {
      showToast(setEmailToast, { type: 'success', message: 'Confirmation email sent to your new address.' })
    }
    setEmailLoading(false)
  }

  // ── Password change ────────────────────────────────────────────
  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault()
    if (newPassword.length < 8) return showToast(setPasswordToast, { type: 'error', message: 'Password must be at least 8 characters.' })
    if (newPassword !== confirmPassword) return showToast(setPasswordToast, { type: 'error', message: 'Passwords do not match.' })

    setPasswordLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) {
      showToast(setPasswordToast, { type: 'error', message: error.message })
    } else {
      showToast(setPasswordToast, { type: 'success', message: 'Password changed!' })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    }
    setPasswordLoading(false)
  }

  return (
    <div className="flex flex-col md:flex-row gap-4 items-start">

      {/* ── Settings menu ──
           One card with hairline rows, so the whole list of what the account
           can do is visible at once. On a phone it stays a horizontal strip:
           eight stacked rows would push the section itself below the fold. ── */}
      <div className="frost-strong rounded-ui overflow-hidden w-full md:w-64 md:flex-shrink-0 flex md:flex-col overflow-x-auto md:overflow-x-visible scrollbar-none">
        {TABS.map(({ key, label, icon: Icon, desc }) => {
          const on = activeTab === key
          const danger = key === 'danger'
          return (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={cn(
                'flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors flex-shrink-0 md:w-full whitespace-nowrap',
                // Hairlines run between rows: down the list on desktop,
                // between the chips on the phone's horizontal strip.
                'border-l first:border-l-0 md:border-l-0 md:border-t md:first:border-t-0 border-line',
                on ? 'bg-sunken' : 'hover:bg-sunken'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" style={{ color: danger ? DANGER : 'var(--ink-3)' }} />
              <span className="min-w-0">
                <span className="block text-[13px] font-bold truncate"
                  style={{ color: danger ? DANGER : on ? 'var(--ink)' : 'var(--ink-2)' }}>{label}</span>
                <span className="block text-[11px] text-ink-3 truncate hidden md:block">{desc}</span>
              </span>
            </button>
          )
        })}
      </div>

      {/* ── Active section ── */}
      <div className="flex-1 w-full min-w-0">

      {/* ── Avatar ── */}
      {activeTab === 'photo' && (
      <Section title="Profile photo" icon={Camera}>
        <div className="flex items-center gap-5">
          <div className="relative flex-shrink-0">
            <div className="w-20 h-20 rounded-full overflow-hidden border border-line">
              <Avatar src={avatarPreview} seed={profile.username} size={80} />
            </div>
            {avatarLoading && (
              <div className="absolute inset-0 rounded-full bg-sunken flex items-center justify-center">
                <Loader2 className="w-5 h-5 text-ink animate-spin" />
              </div>
            )}
          </div>
          <div className="flex-1">
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" onClick={() => fileRef.current?.click()} disabled={avatarLoading}>
                <ImageIcon className="w-4 h-4" />
                Upload photo
              </Button>
              {avatarPreview && (
                <Button variant="danger" onClick={handleAvatarRemove} disabled={avatarLoading}>
                  <Trash2 className="w-4 h-4" />
                  Remove
                </Button>
              )}
            </div>
            <p className="text-xs text-ink-3 mt-2">JPG, PNG, WebP · max 2 MB</p>
            {avatarToast && <div className="mt-2"><ToastMsg toast={avatarToast} /></div>}
          </div>
        </div>
      </Section>
      )}

      {/* ── Profile info ── */}
      {activeTab === 'profile' && (
      <Section title="Personal info" icon={User}>
        <form onSubmit={handleProfileSave} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="display_name" label="Display name"
              placeholder="John Doe"
              value={displayName} onChange={e => setDisplayName(e.target.value)}
            />
            <Input
              id="username" label="Username"
              placeholder="jano_novak"
              value={username} onChange={e => setUsername(e.target.value.toLowerCase())}
              required
            />
          </div>
          {/* Country */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="country_sel" className="text-sm font-medium text-ink-2">Country</label>
            <CountrySelect id="country_sel" value={country} onChange={setCountry} />
            <p className="text-xs text-ink-3">
              Tunes search results when friends look something up to recommend to you.
            </p>
          </div>

          {username !== profile.username && username.length >= 3 && (
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-ui border"
              style={{
                background: 'color-mix(in srgb, var(--cat-books) 12%, transparent)',
                borderColor: 'color-mix(in srgb, var(--cat-books) 32%, transparent)',
              }}>
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" style={{ color: 'var(--cat-books)' }} />
              <p className="text-xs text-ink-2 leading-relaxed">
                Changing your username breaks your old profile link
                (<span className="text-ink-2">/u/{profile.username}</span>) and any story images
                pointing to it. Anyone who saved the old link won&apos;t find you.
              </p>
            </div>
          )}

          {/* Birth date */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="birth_date" className="text-sm font-medium text-ink-2">
              Birth date
            </label>
            <input
              id="birth_date" type="date" required
              value={birthDate} onChange={e => setBirthDate(e.target.value)}
              max={maxBirthDate()}
              className="w-full h-11 px-4 appearance-none rounded-ui bg-surface border border-line-firm text-ink placeholder-ink-3 outline-none transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-wash)]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="bio" className="text-sm font-medium text-ink-2">Bio</label>
            <textarea
              id="bio" rows={3} maxLength={200}
              placeholder="A few words about you..."
              value={bio} onChange={e => setBio(e.target.value)}
              className="w-full px-4 py-2.5 resize-none rounded-ui bg-surface border border-line-firm text-ink placeholder-ink-3 outline-none transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-wash)]"
            />
            <p className="text-xs text-ink-3 text-right">{bio.length}/200</p>
          </div>
          {profileToast && <ToastMsg toast={profileToast} />}
          <div className="flex justify-end">
            <Button type="submit" loading={profileLoading}>Save changes</Button>
          </div>
        </form>

        {/* Saves on its own, outside the form above: it is a single switch and
            waiting for "Save changes" would read as if nothing happened. */}
        <div className="pt-5 mt-5 border-t border-line">
          <button
            type="button"
            onClick={toggleIndexable}
            disabled={indexableSaving}
            className="w-full flex items-start gap-3 p-4 rounded-ui border text-left transition-colors disabled:opacity-60"
            style={indexable
              ? {
                  background: 'var(--brand-wash)',
                  borderColor: 'color-mix(in srgb, var(--brand) 32%, transparent)',
                }
              : { background: 'var(--sunken)', borderColor: 'var(--line)' }}
          >
            {indexable
              ? <Globe className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: 'var(--brand-ink)' }} />
              : <EyeOff className="w-4 h-4 text-ink-3 flex-shrink-0 mt-0.5" />}
            <span className="min-w-0">
              <span className="block text-sm font-bold"
                style={{ color: indexable ? 'var(--brand-ink)' : 'var(--ink-2)' }}>
                Show my profile in search engines {indexable ? '· on' : '· off'}
              </span>
              <span className="block text-xs text-ink-3 leading-relaxed mt-0.5">
                {indexable
                  ? 'Your profile can appear in Google results, so people can find you by name. Turn this off to keep it reachable only by the link you share.'
                  : 'Your profile is hidden from search engines. Anyone with your link can still open it.'}
              </span>
            </span>
          </button>
          {indexableToast && <ToastMsg toast={indexableToast} />}

          <button
            type="button"
            onClick={toggleLibraryPublic}
            disabled={librarySaving}
            className="w-full flex items-start gap-3 p-4 rounded-ui border text-left transition-colors disabled:opacity-60 mt-3"
            style={libraryPublic
              ? {
                  background: 'var(--brand-wash)',
                  borderColor: 'color-mix(in srgb, var(--brand) 32%, transparent)',
                }
              : { background: 'var(--sunken)', borderColor: 'var(--line)' }}
          >
            {libraryPublic
              ? <BookMarked className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: 'var(--brand-ink)' }} />
              : <EyeOff className="w-4 h-4 text-ink-3 flex-shrink-0 mt-0.5" />}
            <span className="min-w-0">
              <span className="block text-sm font-bold"
                style={{ color: libraryPublic ? 'var(--brand-ink)' : 'var(--ink-2)' }}>
                Show my library on my profile {libraryPublic ? '· on' : '· off'}
              </span>
              <span className="block text-xs text-ink-3 leading-relaxed mt-0.5">
                {libraryPublic
                  ? 'Anyone opening your profile sees what you have finished and the scores you gave. Who recommended what is never shown.'
                  : 'Your library is yours alone. Turn this on to show what you have watched, read and played, with your scores.'}
              </span>
            </span>
          </button>
          {libraryToast && <ToastMsg toast={libraryToast} />}
        </div>
      </Section>
      )}

      {/* ── Taste ── */}
      {activeTab === 'taste' && (
      <Section title="Taste" icon={Sparkles}>
        <form onSubmit={handleTasteSave} className="flex flex-col gap-6">
          {GENRE_GROUPS.map(group => (
            <div key={group.key}>
              <p className="text-sm font-medium text-ink-2 mb-2">{group.label}</p>
              <div className="flex flex-wrap gap-2">
                {group.options.map(g => {
                  const active = ((favorites[group.key] as string[] | undefined) ?? []).includes(g)
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => toggleGenre(group.key, g)}
                      // Same chip as onboarding: a wash and the hue as text.
                      // A solid fill put --ink on a mid-tone colour, which on
                      // paper is dark-on-dark.
                      className={cn(
                        'inline-flex items-center h-8 px-3 rounded-ui text-[13px] font-bold border transition-colors',
                        active ? '' : 'bg-surface text-ink-2 border-line-firm hover:bg-sunken hover:text-ink'
                      )}
                      style={active ? {
                        background: `color-mix(in srgb, ${group.accent} 12%, transparent)`,
                        borderColor: `color-mix(in srgb, ${group.accent} 40%, transparent)`,
                        color: group.accent,
                      } : undefined}
                    >
                      {active && <Check className="w-3.5 h-3.5 mr-1.5" />}
                      {g}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}

          {/* Favorite titles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input id="fav_movie" label="Favorite movie"
              placeholder="e.g. Oppenheimer"
              value={favorites.favorite_movie ?? ''}
              onChange={e => setFavorites(f => ({ ...f, favorite_movie: e.target.value }))} />
            <Input id="fav_show" label="Favorite show"
              placeholder="e.g. Severance"
              value={favorites.favorite_show ?? ''}
              onChange={e => setFavorites(f => ({ ...f, favorite_show: e.target.value }))} />
            <Input id="fav_artist" label="Favorite artist"
              placeholder="e.g. Radiohead"
              value={favorites.favorite_artists?.[0] ?? ''}
              onChange={e => setFavorites(f => ({ ...f, favorite_artists: e.target.value ? [e.target.value] : [] }))} />
            <Input id="fav_book" label="Favorite book"
              placeholder="e.g. Dune"
              value={favorites.favorite_book ?? ''}
              onChange={e => setFavorites(f => ({ ...f, favorite_book: e.target.value }))} />
          </div>

          {tasteToast && <ToastMsg toast={tasteToast} />}
          <div className="flex justify-end">
            <Button type="submit" loading={tasteLoading}>Save taste</Button>
          </div>
        </form>
      </Section>
      )}

      {activeTab === 'social' && (
      <Section title="Social links" icon={LinkIcon}>
        <div className="flex flex-col gap-3">
          {[
            { key: 'twitter', icon: XIcon, label: 'X', placeholder: '@username' },
            { key: 'instagram', icon: InstagramIcon, label: 'Instagram', placeholder: '@username' },
            { key: 'tiktok', icon: TikTokIcon, label: 'TikTok', placeholder: '@username' },
            { key: 'github', icon: GitHubIcon, label: 'GitHub', placeholder: 'username' },
            { key: 'website', icon: Globe, label: 'Website', placeholder: 'https://...' },
          ].map(({ key, icon: Icon, label, placeholder }) => (
            <div key={key} className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-sunken border border-line flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4 text-ink-2" />
              </div>
              <div className="flex-1">
                <input
                  type="text"
                  placeholder={placeholder}
                  value={social[key as keyof SocialLinks] ?? ''}
                  onChange={e => setSocial(s => ({ ...s, [key]: e.target.value }))}
                  className="w-full px-3 py-2 text-sm rounded-ui bg-surface border border-line-firm text-ink placeholder-ink-3 outline-none transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-wash)]"
                />
              </div>
            </div>
          ))}
          <p className="text-xs text-ink-3 mt-1">Social links will appear on your public profile.</p>
        </div>
      </Section>
      )}

      {/* ── Notifications ── */}
      {activeTab === 'notifications' && (
      <Section title="Notifications" icon={BellRing}>
        <button
          type="button"
          onClick={toggleDigest}
          disabled={digestSaving}
          className={cn(
            'w-full flex items-start gap-3 p-4 rounded-2xl border text-left transition-all disabled:opacity-60',
            digest
              ? 'bg-teal-500/8 border-teal-500/25'
              : 'bg-sunken border-line hover:bg-sunken'
          )}
        >
          {digest
            ? <BellRing className="w-4 h-4 text-teal-700 flex-shrink-0 mt-0.5" />
            : <BellOff className="w-4 h-4 text-ink-3 flex-shrink-0 mt-0.5" />}
          <span className="min-w-0">
            <span className={cn('block text-sm font-semibold', digest ? 'text-teal-700' : 'text-ink-2')}>
              Daily recommendation digest {digest ? '· on' : '· off'}
            </span>
            <span className="block text-xs text-ink-3 leading-relaxed mt-0.5">
              One email around 16:00 on days when friends sent you something new.
              a single rec in full, busier days summarized. Never sent on quiet days.
            </span>
          </span>
        </button>
        {digestToast && <ToastMsg toast={digestToast} />}
      </Section>
      )}

      {/* ── Email change ── */}
      {activeTab === 'email' && (
      <Section title="Change email" icon={Mail}>
        <form onSubmit={handleEmailChange} className="flex flex-col gap-4">
          <Input
            id="current_email" label="Current email"
            value={email} disabled
            className="opacity-50 cursor-not-allowed"
          />
          <Input
            id="new_email" label="New email" type="email"
            placeholder="new@email.com"
            value={newEmail} onChange={e => setNewEmail(e.target.value)}
            required
          />
          {emailToast && <ToastMsg toast={emailToast} />}
          <div className="flex justify-end">
            <Button type="submit" loading={emailLoading}>Change email</Button>
          </div>
        </form>
      </Section>
      )}

      {/* ── Password change ── */}
      {activeTab === 'password' && (
      <Section title="Change password" icon={Lock}>
        <form onSubmit={handlePasswordChange} className="flex flex-col gap-4">
          <Input
            id="new_password" label="New password" type="password"
            placeholder="min. 8 characters"
            value={newPassword} onChange={e => setNewPassword(e.target.value)}
            required minLength={8}
          />
          <Input
            id="confirm_password" label="Confirm password" type="password"
            placeholder="••••••••"
            value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
            required
          />
          {passwordToast && <ToastMsg toast={passwordToast} />}
          <div className="flex justify-end">
            <Button type="submit" loading={passwordLoading}>Change password</Button>
          </div>
        </form>
      </Section>
      )}

      {/* ── Delete account ── */}
      {activeTab === 'danger' && (
      <Section title="Delete account" icon={ShieldAlert} danger>
        <form onSubmit={handleDeleteAccount} className="flex flex-col gap-4">
          <div className="flex items-start gap-2.5 px-4 py-3 rounded-ui border"
            style={{
              background: `color-mix(in srgb, ${DANGER} 12%, transparent)`,
              borderColor: `color-mix(in srgb, ${DANGER} 32%, transparent)`,
            }}>
            <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-ink-2 leading-relaxed">
              <p className="font-semibold text-red-700 mb-1">This cannot be undone.</p>
              <p>Your profile, all your lists and every recommendation you received will be permanently deleted. Your username will become available to others.</p>
            </div>
          </div>

          <Input
            id="delete_confirm"
            label={`Type your username (${profile.username}) to confirm`}
            placeholder={profile.username}
            value={deleteConfirm}
            onChange={e => setDeleteConfirm(e.target.value)}
            autoComplete="off"
          />

          {deleteToast && <ToastMsg toast={deleteToast} />}

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="danger"
              loading={deleteLoading}
              disabled={deleteConfirm !== profile.username}
            >
              <Trash2 className="w-4 h-4" />
              Delete my account forever
            </Button>
          </div>
        </form>
      </Section>
      )}

      </div>
    </div>
  )
}
