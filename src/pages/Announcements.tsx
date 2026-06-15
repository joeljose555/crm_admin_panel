import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useAppSelector } from '@/store/hooks'
import AnnouncementList from '@/components/announcements/AnnouncementList'
import AnnouncementComposer from '@/components/announcements/AnnouncementComposer'

export default function Announcements() {
  const announcements = useAppSelector((s) => s.announcements.announcements)
  const [showComposer, setShowComposer] = useState(false)

  const sent = announcements.filter((a) => a.status === 'sent')
  const scheduled = announcements.filter((a) => a.status === 'scheduled')
  const drafts = announcements.filter((a) => a.status === 'draft')

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">
            {sent.length} sent · {scheduled.length} scheduled · {drafts.length} draft{drafts.length !== 1 ? 's' : ''}
          </span>
        </div>
        <button onClick={() => setShowComposer((v) => !v)} className="btn-primary">
          <Plus className="w-4 h-4" />
          New Announcement
        </button>
      </div>

      {/* Composer */}
      {showComposer && (
        <AnnouncementComposer onSaved={() => setShowComposer(false)} />
      )}

      {/* Lists by status */}
      {scheduled.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Scheduled</h2>
          <AnnouncementList announcements={scheduled} />
        </div>
      )}

      {drafts.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Drafts</h2>
          <AnnouncementList announcements={drafts} />
        </div>
      )}

      <div>
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
          Sent ({sent.length})
        </h2>
        <AnnouncementList announcements={sent} />
      </div>
    </div>
  )
}
