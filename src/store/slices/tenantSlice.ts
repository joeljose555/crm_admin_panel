import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { CarWashTenant, TenantConfig, TenantMetadata } from '@/types/admin'

interface TenantState {
  tenants: CarWashTenant[]
  loading: boolean
  error: string | null
}

const initialState: TenantState = {
  tenants: [],
  loading: false,
  error: null,
}

const tenantSlice = createSlice({
  name: 'tenants',
  initialState,
  reducers: {
    // ── Initialization ────────────────────────────────────────────────────────
    setTenants(state, action: PayloadAction<CarWashTenant[]>) {
      state.tenants = action.payload
      state.loading = false
      state.error = null
    },

    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload
    },

    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload
      state.loading = false
    },

    // ── CRUD ──────────────────────────────────────────────────────────────────
    addTenant(state, action: PayloadAction<CarWashTenant>) {
      state.tenants.push(action.payload)
    },

    updateTenant(state, action: PayloadAction<Partial<CarWashTenant> & { id: string }>) {
      const { id, ...patch } = action.payload
      const idx = state.tenants.findIndex((t) => t.id === id)
      if (idx !== -1) {
        state.tenants[idx] = { ...state.tenants[idx], ...patch }
      }
    },

    suspendTenant(
      state,
      action: PayloadAction<{ id: string; reason: string; suspendedAt: string }>
    ) {
      const { id, reason, suspendedAt } = action.payload
      const idx = state.tenants.findIndex((t) => t.id === id)
      if (idx !== -1) {
        state.tenants[idx].status = 'suspended'
        state.tenants[idx].suspendReason = reason
        state.tenants[idx].suspendedAt = suspendedAt
      }
    },

    reactivateTenant(state, action: PayloadAction<string>) {
      const idx = state.tenants.findIndex((t) => t.id === action.payload)
      if (idx !== -1) {
        state.tenants[idx].status = 'active'
        state.tenants[idx].suspendReason = undefined
        state.tenants[idx].suspendedAt = undefined
      }
    },

    deleteTenant(state, action: PayloadAction<string>) {
      state.tenants = state.tenants.filter((t) => t.id !== action.payload)
    },

    updateTenantConfig(
      state,
      action: PayloadAction<{ id: string; config: Partial<TenantConfig> }>
    ) {
      const { id, config } = action.payload
      const idx = state.tenants.findIndex((t) => t.id === id)
      if (idx !== -1) {
        state.tenants[idx].config = { ...state.tenants[idx].config, ...config }
      }
    },

    updateTenantMetadata(
      state,
      action: PayloadAction<{ id: string; metadata: Partial<TenantMetadata> }>
    ) {
      const { id, metadata } = action.payload
      const idx = state.tenants.findIndex((t) => t.id === id)
      if (idx !== -1) {
        state.tenants[idx].metadata = { ...state.tenants[idx].metadata, ...metadata }
      }
    },
  },
})

export const {
  setTenants,
  setLoading,
  setError,
  addTenant,
  updateTenant,
  suspendTenant,
  reactivateTenant,
  deleteTenant,
  updateTenantConfig,
  updateTenantMetadata,
} = tenantSlice.actions

export default tenantSlice.reducer
