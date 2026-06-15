import { createAsyncThunk } from '@reduxjs/toolkit'
import type { CarWashTenant, Invoice } from '@/types/admin'
import { addTenant, suspendTenant, reactivateTenant, updateTenant } from '@/store/slices/tenantSlice'
import { addInvoice } from '@/store/slices/billingSlice'
import { logAction } from '@/store/slices/activitySlice'
import type { RootState } from '@/store'

// ── onboardTenant ─────────────────────────────────────────────────────────────
// Creates a new tenant, optionally adds first invoice, then logs the action.

interface OnboardTenantPayload {
  tenant: CarWashTenant
  firstInvoice?: Invoice
  adminId: string
  adminName: string
}

export const onboardTenant = createAsyncThunk<void, OnboardTenantPayload, { state: RootState }>(
  'tenants/onboard',
  async ({ tenant, firstInvoice, adminId, adminName }, { dispatch }) => {
    dispatch(addTenant(tenant))

    if (firstInvoice) {
      dispatch(addInvoice(firstInvoice))
    }

    dispatch(
      logAction({
        action: 'tenant.created',
        performedBy: adminId,
        performedByName: adminName,
        targetType: 'tenant',
        targetId: tenant.id,
        targetName: tenant.name,
        metadata: { plan: tenant.plan, status: tenant.status },
      })
    )
  }
)

// ── suspendTenantWithLog ──────────────────────────────────────────────────────

interface SuspendPayload {
  id: string
  reason: string
  adminId: string
  adminName: string
  tenantName: string
}

export const suspendTenantWithLog = createAsyncThunk<void, SuspendPayload, { state: RootState }>(
  'tenants/suspendWithLog',
  async ({ id, reason, adminId, adminName, tenantName }, { dispatch }) => {
    const now = new Date().toISOString()

    dispatch(suspendTenant({ id, reason, suspendedAt: now }))

    dispatch(
      logAction({
        action: 'tenant.suspended',
        performedBy: adminId,
        performedByName: adminName,
        targetType: 'tenant',
        targetId: id,
        targetName: tenantName,
        metadata: { reason },
      })
    )
  }
)

// ── reactivateTenantWithLog ───────────────────────────────────────────────────

interface ReactivatePayload {
  id: string
  adminId: string
  adminName: string
  tenantName: string
}

export const reactivateTenantWithLog = createAsyncThunk<void, ReactivatePayload, { state: RootState }>(
  'tenants/reactivateWithLog',
  async ({ id, adminId, adminName, tenantName }, { dispatch }) => {
    dispatch(reactivateTenant(id))

    dispatch(
      logAction({
        action: 'tenant.reactivated',
        performedBy: adminId,
        performedByName: adminName,
        targetType: 'tenant',
        targetId: id,
        targetName: tenantName,
      })
    )
  }
)

// ── changePlan ────────────────────────────────────────────────────────────────

interface ChangePlanPayload {
  tenantId: string
  tenantName: string
  fromPlan: string
  toPlan: string
  adminId: string
  adminName: string
}

export const changePlan = createAsyncThunk<void, ChangePlanPayload, { state: RootState }>(
  'tenants/changePlan',
  async ({ tenantId, tenantName, fromPlan, toPlan, adminId, adminName }, { dispatch }) => {
    dispatch(updateTenant({ id: tenantId, plan: toPlan }))

    dispatch(
      logAction({
        action: 'billing.plan_changed',
        performedBy: adminId,
        performedByName: adminName,
        targetType: 'tenant',
        targetId: tenantId,
        targetName: tenantName,
        metadata: { from: fromPlan, to: toPlan },
      })
    )
  }
)
