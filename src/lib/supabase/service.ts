import { createClient } from '@supabase/supabase-js'

// Service-role client — bypasses RLS. ONLY use server-side in trusted contexts
// (e.g. the inbound-email webhook, which authenticates via the Resend/Svix
// signature, not a user session). Never expose the service role key to the client.
export function createServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set')
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
