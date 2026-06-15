import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { Announcement } from '@/types/admin'

interface AnnouncementState {
  announcements: Announcement[]
}

const initialState: AnnouncementState = {
  announcements: [],
}

const announcementSlice = createSlice({
  name: 'announcements',
  initialState,
  reducers: {
    // ── Initialization ────────────────────────────────────────────────────────
    setAnnouncements(state, action: PayloadAction<Announcement[]>) {
      state.announcements = action.payload
    },

    // ── CRUD ──────────────────────────────────────────────────────────────────
    saveDraft(state, action: PayloadAction<Announcement>) {
      state.announcements.unshift(action.payload)
    },

    updateDraft(
      state,
      action: PayloadAction<Partial<Announcement> & { id: string }>
    ) {
      const { id, ...patch } = action.payload
      const idx = state.announcements.findIndex((a) => a.id === id)
      if (idx !== -1 && state.announcements[idx].status === 'draft') {
        state.announcements[idx] = { ...state.announcements[idx], ...patch }
      }
    },

    sendAnnouncement(
      state,
      action: PayloadAction<{ id: string; sentAt: string }>
    ) {
      const { id, sentAt } = action.payload
      const idx = state.announcements.findIndex((a) => a.id === id)
      if (idx !== -1) {
        state.announcements[idx].status = 'sent'
        state.announcements[idx].sentAt = sentAt
      }
    },

    scheduleAnnouncement(
      state,
      action: PayloadAction<{ id: string; scheduledAt: string }>
    ) {
      const { id, scheduledAt } = action.payload
      const idx = state.announcements.findIndex((a) => a.id === id)
      if (idx !== -1) {
        state.announcements[idx].status = 'scheduled'
        state.announcements[idx].scheduledAt = scheduledAt
      }
    },

    deleteAnnouncement(state, action: PayloadAction<string>) {
      const idx = state.announcements.findIndex((a) => a.id === action.payload)
      if (idx !== -1 && state.announcements[idx].status === 'draft') {
        state.announcements.splice(idx, 1)
      }
    },
  },
})

export const {
  setAnnouncements,
  saveDraft,
  updateDraft,
  sendAnnouncement,
  scheduleAnnouncement,
  deleteAnnouncement,
} = announcementSlice.actions

export default announcementSlice.reducer
