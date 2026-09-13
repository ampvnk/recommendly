import { Compass } from 'lucide-react'
import SiteNav from '@/components/SiteNav'
import DeadEnd, { DeadEndLink } from '@/components/states/DeadEnd'

/**
 * The catch-all 404: any URL that matches no route at all lands here.
 *
 * Next serves it with a 404 status and injects noindex itself, so there is
 * nothing to configure — the job here is only to make the dead end usable.
 */
export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteNav />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <DeadEnd
          icon={Compass}
          label="Error 404"
          title="This page doesn’t exist"
          body="Maybe the link is wrong, or the page moved."
        >
          <DeadEndLink href="/">Back to home</DeadEndLink>
        </DeadEnd>
      </main>
    </div>
  )
}
