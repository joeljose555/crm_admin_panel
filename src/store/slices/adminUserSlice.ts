import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { AdminUser, AdminPermission } from '@/types/admin'

interface AdminUserState {
  adminUsers: AdminUser[]
  currentAdminId: string | null
  loading: boolean
}

const initialState: AdminUserState = {
  adminUsers: [],
  currentAdminId: null,
  loading: false,
}

const adminUserSlice = createSlice({
  name: 'adminUsers',
  initialState,
  reducers: {
    // ── Initialization ────────────────────────────────────────────────────────
    setAdminUsers(state, action: PayloadAction<AdminUser[]>) {
      state.adminUsers = action.payload
    },

    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload
    },

    // ── Session ───────────────────────────────────────────────────────────────
    setCurrentAdmin(state, action: PayloadAction<string>) {
      state.currentAdminId = action.payload
      // Stamp lastLoginAt on login
      const idx = state.adminUsers.findIndex((a) => a.id === action.payload)
      if (idx !== -1) {
        state.adminUsers[idx].lastLoginAt = new Date().toISOString()
      }
    },

    clearCurrentAdmin(state) {
      state.currentAdminId = null
    },

    // ── Admin user management ─────────────────────────────────────────────────
    addAdminUser(state, action: PayloadAction<AdminUser>) {
      state.adminUsers.push(action.payload)
    },

    updateAdminUser(
      state,
      action: PayloadAction<Partial<AdminUser> & { id: string }>
    ) {
      const { id, ...patch } = action.payload
      const idx = state.adminUsers.findIndex((a) => a.id === id)
      if (idx !== -1) {
        state.adminUsers[idx] = { ...state.adminUsers[idx], ...patch }
      }
    },

    updatePermissions(
      state,
      action: PayloadAction<{ id: string; permissions: AdminPermission[] }>
    ) {
      const { id, permissions } = action.payload
      const idx = state.adminUsers.findIndex((a) => a.id === id)
      if (idx !== -1) {
        state.adminUsers[idx].permissions = permissions
      }
    },

    deactivateAdmin(state, action: PayloadAction<string>) {
      const idx = state.adminUsers.findIndex((a) => a.id === action.payload)
      if (idx !== -1) {
        state.adminUsers[idx].isActive = false
      }
    },
  },
})

export const {
  setAdminUsers,
  setLoading,
  setCurrentAdmin,
  clearCurrentAdmin,
  addAdminUser,
  updateAdminUser,
  updatePermissions,
  deactivateAdmin,
} = adminUserSlice.actions

export default adminUserSlice.reducer
