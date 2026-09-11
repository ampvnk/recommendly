import { createHmac } from 'node:crypto'

// HMAC token for one-click digest unsubscribe links. Derived from the user id
// and CRON_SECRET — no extra DB column, can't be forged without the secret.
export function unsubscribeToken(userId: string, secret: string): string {
  return createHmac('sha256', secret).update(`digest:${userId}`).digest('hex').slice(0, 32)
}
