import { format, parseISO } from 'date-fns'
import { Trash2 } from 'lucide-react'
import type { Announcement } from '@/types/admin'
import { useAppDispatch } from '@/store/hooks'
import { deleteAnnouncement } from '@/store/slices/announcementSlice'
import { clsx } from 'clsx'

interface Props {
  announcements: Announcement[]
}

const STATUS_BADGE: Record<Announcement['status'], string> = {
  draft: 'bg-slate-100 text-slate-600',
  scheduled: 'bg-blue-100 text-blue-700',
  sent: 'bg-emerald-100 text-emerald-700',
}

const AUDIENCE_LABEL: Record<string, string> = {
  all: 'All Tenants',
  active: 'Active Tenants',
  trial: 'Trial Tenants',
  suspended: 'Suspended Tenants',
}

export default function AnnouncementList({ announcements }: Props) {
  const dispatch = useAppDispatch()

  if (announcements.length === 0) {
    return (
      <div className="card p-10 text-center text-slate-400 text-sm">
        No announcements yet. Create one using the form.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {announcements.map((ann) => (
        <div key={ann.id} className="card p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className={clsx('text-2xs font-semibold px-2 py-0.5 rounded-full capitalize', STATUS_BADGE[ann.status])}>
                  {ann.status}
                </span>
                <span className="text-2xs text-slate-400">
                  {AUDIENCE_LABEL[ann.targetAudience] ?? ann.targetAudience}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-900">{ann.title}</p>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{ann.body}</p>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-2xs text-slate-400">By {ann.createdByName}</span>
                <span className="text-2xs text-slate-400">
                  {ann.sentAt
                    ? `Sent ${format(parseISO(ann.sentAt), 'dd MMM yyyy, HH:mm')}`
                    : ann.scheduledAt
                      ? `Scheduled for ${format(parseISO(ann.scheduledAt), 'dd MMM yyyy, HH:mm')}`
                      : `Draft · ${format(parseISO(ann.createdAt), 'dd MMM yyyy')}`}
                </span>
              </div>
            </div>

            {ann.status === 'draft' && (
              <button
                onClick={() => dispatch(deleteAnnouncement(ann.id))}
                title="Delete draft"
                className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
