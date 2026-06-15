import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { nanoid } from 'nanoid'
import type { ActivityLog } from '@/types/admin'

interface ActivityState {
  logs: ActivityLog[]
}

const initialState: ActivityState = {
  logs: [],
}

const MAX_LOGS = 1000

const activitySlice = createSlice({
  name: 'activity',
  initialState,
  reducers: {
    // ── Initialization ────────────────────────────────────────────────────────
    setLogs(state, action: PayloadAction<ActivityLog[]>) {
      state.logs = action.payload
    },

    // ── Append-only audit entry ───────────────────────────────────────────────
    // Uses prepare callback so nanoid() and Date.now() run before the reducer,
    // keeping the reducer itself pure while still generating IDs internally.
    logAction: {
      reducer(state, action: PayloadAction<ActivityLog>) {
        state.logs.unshift(action.payload)
        if (state.logs.length > MAX_LOGS) {
          state.logs = state.logs.slice(0, MAX_LOGS)
        }
      },
      prepare(entry: Omit<ActivityLog, 'id' | 'performedAt'>) {
        return {
          payload: {
            ...entry,
            id: nanoid(),
            performedAt: new Date().toISOString(),
          } satisfies ActivityLog,
        }
      },
    },
  },
})

export const { setLogs, logAction } = activitySlice.actions

export default activitySlice.reducer
