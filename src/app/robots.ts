import type { MetadataRoute } from 'next'

const appUrl = process.env.NEXT_PUBLIC_APP_URL?.startsWith('https')
  ? process.env.NEXT_PUBLIC_APP_URL
  : 'https://rcmndly.com'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Private/app areas + share-token links stay out of search engines
      disallow: ['/dashboard', '/onboarding', '/api/', '/r/', '/promo', '/dizajnm', '/logotyp'],
    },
    sitemap: `${appUrl}/sitemap.xml`,
  }
}
