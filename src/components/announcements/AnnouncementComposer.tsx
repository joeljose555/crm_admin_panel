import { useState } from 'react'
import { nanoid } from 'nanoid'
import { Send, Clock, Save } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { saveDraft } from '@/store/slices/announcementSlice'
import { sendAnnouncementWithLog, scheduleAnnouncementWithLog } from '@/store/thunks/announcementThunks'
import type { AnnouncementAudience } from '@/types/admin'

interface Props {
  onSaved: () => void
}

const AUDIENCE_OPTIONS: { value: AnnouncementAudience; label: string }[] = [
  { value: 'all', label: 'All Tenants' },
  { value: 'active', label: 'Active Tenants Only' },
  { value: 'trial', label: 'Trial Tenants Only' },
  { value: 'suspended', label: 'Suspended Tenants' },
]

export default function AnnouncementComposer({ onSaved }: Props) {
  const dispatch = useAppDispatch()
  const currentAdminId = useAppSelector((s) => s.adminUsers.currentAdminId)
  const currentAdmin = useAppSelector((s) =>
    s.adminUsers.adminUsers.find((a) => a.id === currentAdminId)
  )

  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [audience, setAudience] = useState<AnnouncementAudience>('all')
  const [scheduleDate, setScheduleDate] = useState('')
  const [loading, setLoading] = useState(false)

  function buildAnnouncement() {
    return {
      id: `ann_${nanoid(8)}`,
      title,
      body,
      targetAudience: audience,
      status: 'draft' as const,
      createdBy: currentAdmin?.id ?? '',
      createdByName: currentAdmin?.name ?? '',
      createdAt: new Date().toISOString(),
    }
  }

  async function handleSaveDraft() {
    if (!title.trim() || !body.trim()) return
    setLoading(true)
    dispatch(saveDraft(buildAnnouncement()))
    setLoading(false)
    onSaved()
    resetForm()
  }

  async function handleSend() {
    if (!title.trim() || !body.trim() || !currentAdmin) return
    setLoading(true)
    const ann = buildAnnouncement()
    await dispatch(
      sendAnnouncementWithLog({
        announcement: ann,
        adminId: currentAdmin.id,
        adminName: currentAdmin.name,
      })
    )
    setLoading(false)
    onSaved()
    resetForm()
  }

  async function handleSchedule() {
    if (!title.trim() || !body.trim() || !scheduleDate || !currentAdmin) return
    setLoading(true)
    const ann = buildAnnouncement()
    await dispatch(
      scheduleAnnouncementWithLog({
        announcement: ann,
        scheduledAt: new Date(scheduleDate).toISOString(),
        adminId: currentAdmin.id,
        adminName: currentAdmin.name,
      })
    )
    setLoading(false)
    onSaved()
    resetForm()
  }

  function resetForm() {
    setTitle('')
    setBody('')
    setAudience('all')
    setScheduleDate('')
  }

  const isValid = title.trim() && body.trim()

  return (
    <div className="card p-5 space-y-4">
      <h3 className="text-sm font-semibold text-slate-900">New Announcement</h3>

      <div>
        <label className="label">Title</label>
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Announcement title…" />
      </div>

      <div>
        <label className="label">Body</label>
        <textarea
          className="input resize-none h-32"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write your message to tenants…"
        />
      </div>

      <div>
        <label className="label">Audience</label>
        <select className="input" value={audience} onChange={(e) => setAudience(e.target.value as AnnouncementAudience)}>
          {AUDIENCE_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="label">Schedule (optional)</label>
        <input
          type="datetime-local"
          className="input"
          value={scheduleDate}
          onChange={(e) => setScheduleDate(e.target.value)}
        />
      </div>

      <div className="flex gap-2 flex-wrap">
        <button onClick={handleSaveDraft} disabled={!isValid || loading} className="btn-secondary">
          <Save className="w-4 h-4" />
          Save Draft
        </button>
        {scheduleDate && (
          <button onClick={handleSchedule} disabled={!isValid || loading} className="btn-secondary">
            <Clock className="w-4 h-4" />
            Schedule
          </button>
        )}
        <button onClick={handleSend} disabled={!isValid || loading} className="btn-primary ml-auto">
          <Send className="w-4 h-4" />
          {loading ? 'Sending…' : 'Send Now'}
        </button>
      </div>
    </div>
  )
}
