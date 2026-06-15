import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { SubscriptionPlan, Invoice } from '@/types/admin'

interface BillingState {
  plans: SubscriptionPlan[]
  invoices: Invoice[]
  loading: boolean
  error: string | null
}

const initialState: BillingState = {
  plans: [],
  invoices: [],
  loading: false,
  error: null,
}

const billingSlice = createSlice({
  name: 'billing',
  initialState,
  reducers: {
    // ── Initialization ────────────────────────────────────────────────────────
    setPlans(state, action: PayloadAction<SubscriptionPlan[]>) {
      state.plans = action.payload
    },

    setInvoices(state, action: PayloadAction<Invoice[]>) {
      state.invoices = action.payload
    },

    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload
    },

    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload
      state.loading = false
    },

    // ── Plans ─────────────────────────────────────────────────────────────────
    addPlan(state, action: PayloadAction<SubscriptionPlan>) {
      state.plans.push(action.payload)
    },

    updatePlan(
      state,
      action: PayloadAction<Partial<SubscriptionPlan> & { id: string }>
    ) {
      const { id, ...patch } = action.payload
      const idx = state.plans.findIndex((p) => p.id === id)
      if (idx !== -1) {
        state.plans[idx] = { ...state.plans[idx], ...patch }
      }
    },

    archivePlan(state, action: PayloadAction<string>) {
      const idx = state.plans.findIndex((p) => p.id === action.payload)
      if (idx !== -1) {
        state.plans[idx].archived = true
      }
    },

    // ── Invoices ──────────────────────────────────────────────────────────────
    addInvoice(state, action: PayloadAction<Invoice>) {
      state.invoices.push(action.payload)
    },

    markInvoicePaid(
      state,
      action: PayloadAction<{ id: string; paidAt: string }>
    ) {
      const { id, paidAt } = action.payload
      const idx = state.invoices.findIndex((inv) => inv.id === id)
      if (idx !== -1) {
        state.invoices[idx].status = 'paid'
        state.invoices[idx].paidAt = paidAt
      }
    },

    voidInvoice(state, action: PayloadAction<string>) {
      const idx = state.invoices.findIndex((inv) => inv.id === action.payload)
      if (idx !== -1) {
        state.invoices[idx].status = 'void'
      }
    },
  },
})

export const {
  setPlans,
  setInvoices,
  setLoading,
  setError,
  addPlan,
  updatePlan,
  archivePlan,
  addInvoice,
  markInvoicePaid,
  voidInvoice,
} = billingSlice.actions

export default billingSlice.reducer
