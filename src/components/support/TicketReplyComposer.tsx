import { useState } from 'react'
import { Send, X } from 'lucide-react'
import { nanoid } from 'nanoid'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { replyToTicket } from '@/store/thunks/supportThunks'

interface Props {
  ticketId: string
  onClose: () => void
}

export default function TicketReplyComposer({ ticketId, onClose }: Props) {
  const dispatch = useAppDispatch()
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)

  const currentAdminId = useAppSelector((s) => s.adminUsers.currentAdminId)
  const currentAdmin = useAppSelector((s) =>
    s.adminUsers.adminUsers.find((a) => a.id === currentAdminId)
  )

  async function handleSend() {
    if (!content.trim() || !currentAdmin) return
    setLoading(true)

    await dispatch(
      replyToTicket({
        ticketId,
        message: {
          id: nanoid(),
          authorId: currentAdmin.id,
          authorName: currentAdmin.name,
          authorType: 'admin',
          content: content.trim(),
          createdAt: new Date().toISOString(),
        },
      })
    )

    setContent('')
    setLoading(false)
    onClose()
  }

  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-800">Reply to Tenant</p>
        <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded text-slate-400">
          <X className="w-4 h-4" />
        </button>
      </div>
      <textarea
        className="input resize-none h-28"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Write your reply…"
        autoFocus
      />
      <div className="flex justify-end">
        <button
          onClick={handleSend}
          disabled={!content.trim() || loading}
          className="btn-primary disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          {loading ? 'Sending…' : 'Send Reply'}
        </button>
      </div>
    </div>
  )
}
