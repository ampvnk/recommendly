export interface Country {
  code: string   // ISO 3166-1 alpha-2
  name: string
  flag: string
  tmdbRegion: string  // TMDB watch/providers region
  tmdbLang: string    // TMDB language (content in English, market-specific)
}

export const COUNTRIES: Country[] = [
  { code: 'US', name: 'United States', flag: '🇺🇸', tmdbRegion: 'US', tmdbLang: 'en-US' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', tmdbRegion: 'GB', tmdbLang: 'en-GB' },
  { code: 'SK', name: 'Slovakia', flag: '🇸🇰', tmdbRegion: 'SK', tmdbLang: 'en-US' },
  { code: 'CZ', name: 'Czech Republic', flag: '🇨🇿', tmdbRegion: 'CZ', tmdbLang: 'en-US' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', tmdbRegion: 'DE', tmdbLang: 'en-US' },
  { code: 'AT', name: 'Austria', flag: '🇦🇹', tmdbRegion: 'AT', tmdbLang: 'en-US' },
  { code: 'FR', name: 'France', flag: '🇫🇷', tmdbRegion: 'FR', tmdbLang: 'en-US' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸', tmdbRegion: 'ES', tmdbLang: 'en-US' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹', tmdbRegion: 'IT', tmdbLang: 'en-US' },
  { code: 'PL', name: 'Poland', flag: '🇵🇱', tmdbRegion: 'PL', tmdbLang: 'en-US' },
  { code: 'HU', name: 'Hungary', flag: '🇭🇺', tmdbRegion: 'HU', tmdbLang: 'en-US' },
  { code: 'RO', name: 'Romania', flag: '🇷🇴', tmdbRegion: 'RO', tmdbLang: 'en-US' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱', tmdbRegion: 'NL', tmdbLang: 'en-US' },
  { code: 'BE', name: 'Belgium', flag: '🇧🇪', tmdbRegion: 'BE', tmdbLang: 'en-US' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪', tmdbRegion: 'SE', tmdbLang: 'en-US' },
  { code: 'NO', name: 'Norway', flag: '🇳🇴', tmdbRegion: 'NO', tmdbLang: 'en-US' },
  { code: 'DK', name: 'Denmark', flag: '🇩🇰', tmdbRegion: 'DK', tmdbLang: 'en-US' },
  { code: 'FI', name: 'Finland', flag: '🇫🇮', tmdbRegion: 'FI', tmdbLang: 'en-US' },
  { code: 'PT', name: 'Portugal', flag: '🇵🇹', tmdbRegion: 'PT', tmdbLang: 'en-US' },
  { code: 'CH', name: 'Switzerland', flag: '🇨🇭', tmdbRegion: 'CH', tmdbLang: 'en-US' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', tmdbRegion: 'CA', tmdbLang: 'en-US' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', tmdbRegion: 'AU', tmdbLang: 'en-US' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵', tmdbRegion: 'JP', tmdbLang: 'en-US' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷', tmdbRegion: 'KR', tmdbLang: 'en-US' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷', tmdbRegion: 'BR', tmdbLang: 'en-US' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽', tmdbRegion: 'MX', tmdbLang: 'en-US' },
  { code: 'IN', name: 'India', flag: '🇮🇳', tmdbRegion: 'IN', tmdbLang: 'en-US' },
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦', tmdbRegion: 'ZA', tmdbLang: 'en-US' },
]

export function getCountry(code: string): Country {
  return COUNTRIES.find(c => c.code === code) ?? COUNTRIES[0]
}
