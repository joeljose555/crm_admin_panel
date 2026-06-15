import { createAsyncThunk } from '@reduxjs/toolkit'
import { saveDraft, sendAnnouncement, scheduleAnnouncement } from '@/store/slices/announcementSlice'
import { logAction } from '@/store/slices/activitySlice'
import { updateTenantConfig } from '@/store/slices/tenantSlice'
import type { Announcement, TenantConfig } from '@/types/admin'
import type { RootState } from '@/store'

// ── sendAnnouncementWithLog ───────────────────────────────────────────────────

interface SendAnnouncementPayload {
  announcement: Omit<Announcement, 'sentAt'>
  adminId: string
  adminName: string
}

export const sendAnnouncementWithLog = createAsyncThunk<void, SendAnnouncementPayload, { state: RootState }>(
  'announcements/sendWithLog',
  async ({ announcement, adminId, adminName }, { dispatch }) => {
    const now = new Date().toISOString()

    dispatch(saveDraft({ ...announcement, status: 'draft' }))
    dispatch(sendAnnouncement({ id: announcement.id, sentAt: now }))

    dispatch(
      logAction({
        action: 'announcement.sent',
        performedBy: adminId,
        performedByName: adminName,
        targetType: 'announcement',
        targetId: announcement.id,
        targetName: announcement.title,
        metadata: { audience: announcement.targetAudience },
      })
    )
  }
)

// ── scheduleAnnouncementWithLog ───────────────────────────────────────────────

interface ScheduleAnnouncementPayload {
  announcement: Omit<Announcement, 'sentAt' | 'scheduledAt'>
  scheduledAt: string
  adminId: string
  adminName: string
}

export const scheduleAnnouncementWithLog = createAsyncThunk<void, ScheduleAnnouncementPayload, { state: RootState }>(
  'announcements/scheduleWithLog',
  async ({ announcement, scheduledAt, adminId, adminName }, { dispatch }) => {
    dispatch(saveDraft({ ...announcement, status: 'draft' }))
    dispatch(scheduleAnnouncement({ id: announcement.id, scheduledAt }))

    dispatch(
      logAction({
        action: 'announcement.scheduled',
        performedBy: adminId,
        performedByName: adminName,
        targetType: 'announcement',
        targetId: announcement.id,
        targetName: announcement.title,
        metadata: { scheduledAt },
      })
    )
  }
)

// ── updateTenantConfigWithLog ─────────────────────────────────────────────────

interface UpdateConfigPayload {
  tenantId: string
  tenantName: string
  config: Partial<TenantConfig>
  configKey: string
  configValue: boolean
  adminId: string
  adminName: string
}

export const updateTenantConfigWithLog = createAsyncThunk<void, UpdateConfigPayload, { state: RootState }>(
  'tenants/updateConfigWithLog',
  async ({ tenantId, tenantName, config, configKey, configValue, adminId, adminName }, { dispatch }) => {
    dispatch(updateTenantConfig({ id: tenantId, config }))

    dispatch(
      logAction({
        action: 'tenant.config_updated',
        performedBy: adminId,
        performedByName: adminName,
        targetType: 'tenant',
        targetId: tenantId,
        targetName: tenantName,
        metadata: { key: configKey, value: configValue },
      })
    )
  }
)
