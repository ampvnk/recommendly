'use client'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import type { Recommendation, StreamingProvider, Category } from '@/types'
import { fetchLiveProviders, providerHref } from './providers'
import { safeHttpUrl } from '@/lib/utils'

// ── Service logo link ────────────────────────────────────────────
function ServiceLogo({ href, domain, label }: { href: string; domain: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={label}
      className="opacity-70 hover:opacity-100 transition-opacity flex-shrink-0"
    >
      <Image
        src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
        alt={label}
        width={20}
        height={20}
        className="rounded-md"
        unoptimized
      />
    </a>
  )
}

// Providers we deliberately never show for movies/series (product decision).
const HIDDEN_PROVIDER = /google play|justwatch/i

// ── Live movie/series availability ───────────────────────────────
function LiveProviderLinks({ rec, country, category, fallback }: {
  rec: Recommendation; country: string; category: 'movies' | 'series'; fallback: StreamingProvider[]
}) {
  const [live, setLive] = useState<StreamingProvider[] | null>(null)
  const tmdbId = rec.item_metadata?.tmdb_id

  useEffect(() => {
    if (!tmdbId) return
    let active = true
    fetchLiveProviders(category === 'movies' ? 'movie' : 'tv', tmdbId, country)
      .then(data => { if (active) setLive(data.providers ?? []) })
    return () => { active = false }
  }, [tmdbId, category, country])

  // Live data wins; stored metadata bridges the gap while loading
  const providers = (live ?? fallback).filter(p => !HIDDEN_PROVIDER.test(p.provider_name))
  // Nothing to show (or everything filtered out) → render nothing, no JustWatch fallback
  if (providers.length === 0) return null
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {providers.slice(0, 5).map(p => (
        <a key={p.provider_id} href={providerHref(p, rec.item_title)} target="_blank" rel="noopener noreferrer"
          title={`${rec.item_title} on ${p.provider_name}${p.type === 'rent' || p.type === 'buy' ? ' (rent/buy)' : ''}`}
          className="opacity-60 hover:opacity-100 transition-opacity">
          <Image src={`https://image.tmdb.org/t/p/w45${p.logo_path}`} alt={p.provider_name} width={20} height={20} className="rounded-md" />
        </a>
      ))}
    </div>
  )
}

// ── Availability links ───────────────────────────────────────────
export default function AvailabilityLinks({ rec, country, category }: { rec: Recommendation; country: string; category: Category }) {
  const meta = rec.item_metadata
  const providers = meta?.providers ?? []
  const q = encodeURIComponent(rec.item_title)

  // ── Music ────────────────────────────────────────────────────
  if (category === 'music') {
    const spotifyQ = encodeURIComponent(`${rec.item_title} ${meta?.artist ?? ''}`.trim())
    return (
      <div className="flex gap-1.5">
        <ServiceLogo href={`https://open.spotify.com/search/${spotifyQ}`} domain="spotify.com" label="Spotify" />
        <ServiceLogo href={`https://music.apple.com/search?term=${spotifyQ}`} domain="music.apple.com" label="Apple Music" />
      </div>
    )
  }

  // ── Movies / Series — live TMDB availability (stored metadata only as fallback) ──
  if (category === 'movies' || category === 'series') {
    return <LiveProviderLinks rec={rec} country={country} category={category} fallback={providers} />
  }

  // ── Books — country-specific bookstores ──────────────────────
  if (category === 'books') {
    if (country === 'SK') return (
      <div className="flex gap-1.5">
        <ServiceLogo href={`https://www.martinus.sk/?uItemSearch=${q}`} domain="martinus.sk" label="Martinus" />
        <ServiceLogo href={`https://www.pantarhei.sk/vyhladavanie?q=${q}`} domain="pantarhei.sk" label="Panta Rhei" />
      </div>
    )
    if (country === 'CZ') return (
      <div className="flex gap-1.5">
        <ServiceLogo href={`https://www.databazeknih.cz/search?q=${q}`} domain="databazeknih.cz" label="Databáze knih" />
        <ServiceLogo href={`https://www.kosmas.cz/hledani/?dotaz=${q}`} domain="kosmas.cz" label="Kosmas" />
      </div>
    )
    if (country === 'DE' || country === 'AT' || country === 'CH') return (
      <div className="flex gap-1.5">
        <ServiceLogo href={`https://www.amazon.de/s?k=${q}`} domain="amazon.de" label="Amazon.de" />
        <ServiceLogo href={`https://www.thalia.de/suche?sq=${q}`} domain="thalia.de" label="Thalia" />
      </div>
    )
    if (country === 'GB') return (
      <div className="flex gap-1.5">
        <ServiceLogo href={`https://www.amazon.co.uk/s?k=${q}`} domain="amazon.co.uk" label="Amazon UK" />
        <ServiceLogo href={`https://www.waterstones.com/books/search/term/${q}`} domain="waterstones.com" label="Waterstones" />
      </div>
    )
    // Default books fallback
    return <ServiceLogo href={`https://www.amazon.com/s?k=${q}+book`} domain="amazon.com" label="Amazon" />
  }

  // ── Games — Steam page if we have it, otherwise store search ──
  if (category === 'games') {
    return (
      <div className="flex gap-1.5">
        <ServiceLogo
          href={safeHttpUrl(meta?.external_url) ?? `https://store.steampowered.com/search/?term=${q}`}
          domain="store.steampowered.com" label="Steam" />
        <ServiceLogo href={`https://www.metacritic.com/search/${q}/`} domain="metacritic.com" label="Metacritic" />
      </div>
    )
  }

  // ── Podcasts — direct Apple link when stored, plus Spotify search ──
  if (category === 'podcasts') {
    return (
      <div className="flex gap-1.5">
        {safeHttpUrl(meta?.providers_link) && (
          <ServiceLogo href={safeHttpUrl(meta?.providers_link)!} domain="podcasts.apple.com" label="Apple Podcasts" />
        )}
        <ServiceLogo href={`https://open.spotify.com/search/${q}/podcasts`} domain="spotify.com" label="Spotify" />
      </div>
    )
  }

  // ── Places — straight to the map ──────────────────────────────
  if (category === 'places') {
    const mapsQ = encodeURIComponent(`${rec.item_title} ${meta?.description ?? ''}`.trim())
    return (
      <ServiceLogo
        href={safeHttpUrl(meta?.external_url) ?? `https://www.google.com/maps/search/?api=1&query=${mapsQ}`}
        domain="maps.google.com" label="Google Maps" />
    )
  }

  return null
}
