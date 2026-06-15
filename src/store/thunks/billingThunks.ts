import { createAsyncThunk } from '@reduxjs/toolkit'
import { markInvoicePaid, voidInvoice } from '@/store/slices/billingSlice'
import { logAction } from '@/store/slices/activitySlice'
import type { RootState } from '@/store'

// ── collectPayment ────────────────────────────────────────────────────────────

interface CollectPaymentPayload {
  invoiceId: string
  tenantId: string
  tenantName: string
  adminId: string
  adminName: string
}

export const collectPayment = createAsyncThunk<void, CollectPaymentPayload, { state: RootState }>(
  'billing/collectPayment',
  async ({ invoiceId, tenantId, tenantName, adminId, adminName }, { dispatch }) => {
    const paidAt = new Date().toISOString()

    dispatch(markInvoicePaid({ id: invoiceId, paidAt }))

    dispatch(
      logAction({
        action: 'billing.invoice_paid',
        performedBy: adminId,
        performedByName: adminName,
        targetType: 'invoice',
        targetId: invoiceId,
        targetName: `Invoice for ${tenantName}`,
        metadata: { tenantId, paidAt },
      })
    )
  }
)

// ── voidInvoiceWithLog ────────────────────────────────────────────────────────

interface VoidInvoicePayload {
  invoiceId: string
  tenantName: string
  adminId: string
  adminName: string
}

export const voidInvoiceWithLog = createAsyncThunk<void, VoidInvoicePayload, { state: RootState }>(
  'billing/voidInvoice',
  async ({ invoiceId, tenantName, adminId, adminName }, { dispatch }) => {
    dispatch(voidInvoice(invoiceId))

    dispatch(
      logAction({
        action: 'billing.invoice_voided',
        performedBy: adminId,
        performedByName: adminName,
        targetType: 'invoice',
        targetId: invoiceId,
        targetName: `Invoice for ${tenantName}`,
      })
    )
  }
)
