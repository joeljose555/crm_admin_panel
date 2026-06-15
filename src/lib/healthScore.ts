import { CarWashTenant } from '@/types/admin'
import { differenceInDays, parseISO } from 'date-fns'

/**
 * Computes a 0–100 health score for a tenant based on 5 weighted signals.
 *
 * Weights:
 *   Last booking recency:  30%
 *   Payment status:        25%
 *   MoM booking delta:     20%
 *   Staff login activity:  15%
 *   Trial conversion:      10%
 */
export function computeHealthScore(tenant: CarWashTenant): number {
  const now = new Date()

  // ── Signal 1: Last booking recency (30%) ────────────────────────────────
  // Score 100 if active within 7 days, 0 if no activity in 90+ days
  const daysSinceActive = differenceInDays(now, parseISO(tenant.metadata.lastActiveAt))
  const recencyScore = Math.max(0, Math.min(100, 100 - (daysSinceActive / 90) * 100))

  // ── Signal 2: Payment status (25%) ──────────────────────────────────────
  let paymentScore = 100
  if (tenant.subscription.status === 'past_due') paymentScore = 0
  else if (tenant.subscription.status === 'canceled') paymentScore = 0
  else if (tenant.subscription.status === 'trial') paymentScore = 70

  // ── Signal 3: MoM booking delta (20%) ───────────────────────────────────
  // Compare this month vs last month. Growth = 100, flat = 60, severe decline = 0
  const thisMonth = tenant.metadata.bookingsThisMonth
  const lastMonth = tenant.metadata.bookingsLastMonth

  let momScore = 60
  if (lastMonth === 0) {
    momScore = thisMonth > 0 ? 80 : 40
  } else {
    const delta = (thisMonth - lastMonth) / lastMonth
    if (delta >= 0.2) momScore = 100
    else if (delta >= 0) momScore = 80
    else if (delta >= -0.1) momScore = 60
    else if (delta >= -0.3) momScore = 40
    else momScore = 10
  }

  // ── Signal 4: Staff login activity (15%) ────────────────────────────────
  // staffLoginCount is logins in the last 30 days
  const loginScore = Math.min(100, (tenant.metadata.staffLoginCount / 30) * 100)

  // ── Signal 5: Trial conversion (10%) ────────────────────────────────────
  // Converted (active/paid) = 100, currently on trial = 60, never started = 0
  let conversionScore = 100
  if (tenant.status === 'trial') conversionScore = 60
  else if (tenant.status === 'pending_setup') conversionScore = 30
  else if (tenant.status === 'suspended') conversionScore = 20
  else if (tenant.status === 'churned') conversionScore = 0

  const score =
    recencyScore * 0.3 +
    paymentScore * 0.25 +
    momScore * 0.2 +
    loginScore * 0.15 +
    conversionScore * 0.1

  return Math.round(Math.max(0, Math.min(100, score)))
}

export function getHealthLabel(score: number): string {
  if (score >= 80) return 'Healthy'
  if (score >= 60) return 'Good'
  if (score >= 40) return 'Attention'
  if (score >= 20) return 'At Risk'
  return 'Critical'
}

export function getHealthColor(score: number): string {
  if (score >= 80) return 'text-emerald-600'
  if (score >= 60) return 'text-blue-600'
  if (score >= 40) return 'text-amber-500'
  if (score >= 20) return 'text-orange-500'
  return 'text-red-600'
}

export function getHealthBg(score: number): string {
  if (score >= 80) return 'bg-emerald-50 text-emerald-700'
  if (score >= 60) return 'bg-blue-50 text-blue-700'
  if (score >= 40) return 'bg-amber-50 text-amber-700'
  if (score >= 20) return 'bg-orange-50 text-orange-700'
  return 'bg-red-50 text-red-700'
}
