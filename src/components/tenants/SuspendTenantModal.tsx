import { useState } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import type { CarWashTenant } from '@/types/admin'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { suspendTenantWithLog, reactivateTenantWithLog } from '@/store/thunks/tenantThunks'

interface Props {
  tenant: CarWashTenant
  mode: 'suspend' | 'reactivate'
  onClose: () => void
}

export default function SuspendTenantModal({ tenant, mode, onClose }: Props) {
  const dispatch = useAppDispatch()
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)

  const currentAdminId = useAppSelector((s) => s.adminUsers.currentAdminId)
  const currentAdmin = useAppSelector((s) =>
    s.adminUsers.adminUsers.find((a) => a.id === currentAdminId)
  )

  async function handleConfirm() {
    if (!currentAdmin) return
    if (mode === 'suspend' && !reason.trim()) return

    setLoading(true)
    try {
      if (mode === 'suspend') {
        await dispatch(
          suspendTenantWithLog({
            id: tenant.id,
            reason: reason.trim(),
            adminId: currentAdmin.id,
            adminName: currentAdmin.name,
            tenantName: tenant.name,
          })
        )
      } else {
        await dispatch(
          reactivateTenantWithLog({
            id: tenant.id,
            adminId: currentAdmin.id,
            adminName: currentAdmin.name,
            tenantName: tenant.name,
          })
        )
      }
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${mode === 'suspend' ? 'bg-amber-100' : 'bg-emerald-100'}`}>
              <AlertTriangle
                className={`w-5 h-5 ${mode === 'suspend' ? 'text-amber-600' : 'text-emerald-600'}`}
              />
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              {mode === 'suspend' ? 'Suspend Tenant' : 'Reactivate Tenant'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <p className="text-sm text-slate-600">
            {mode === 'suspend' ? (
              <>
                You are about to <strong>suspend</strong>{' '}
                <span className="font-semibold text-slate-900">{tenant.name}</span>. Their CRM will
                become inaccessible to staff and customers.
              </>
            ) : (
              <>
                You are about to <strong>reactivate</strong>{' '}
                <span className="font-semibold text-slate-900">{tenant.name}</span>. Their CRM will
                resume normal operation immediately.
              </>
            )}
          </p>

          {mode === 'suspend' && (
            <div>
              <label className="label">
                Reason for suspension <span className="text-red-500">*</span>
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="input resize-none h-24"
                placeholder="Payment overdue, violation of terms, owner requested…"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-slate-200">
          <button onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading || (mode === 'suspend' && !reason.trim())}
            className={mode === 'suspend' ? 'btn-danger' : 'btn-primary'}
          >
            {loading ? 'Processing…' : mode === 'suspend' ? 'Suspend Tenant' : 'Reactivate Tenant'}
          </button>
        </div>
      </div>
    </div>
  )
}
