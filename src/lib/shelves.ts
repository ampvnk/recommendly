// Shelf (list) limits. Base allowance plus a referral bonus — kept in sync
// with the DB enforcement in supabase/migrations/017_shelf_limits.sql.
export const SHELF_BASE = 2
export const SHELF_PER_REFERRAL = 2

export function shelfLimitFor(referrals: number): number {
  return SHELF_BASE + SHELF_PER_REFERRAL * Math.max(0, referrals)
}
