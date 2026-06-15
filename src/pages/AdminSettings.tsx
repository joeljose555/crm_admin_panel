import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { clsx } from 'clsx'
import type { AdminUser } from '@/types/admin'
import AdminUserTable from '@/components/settings/AdminUserTable'
import AdminUserModal from '@/components/settings/AdminUserModal'
import PlanManagerTable from '@/components/settings/PlanManagerTable'
import ActivityLogTable from '@/components/settings/ActivityLogTable'

type Tab = 'admins' | 'plans' | 'activity'

function getTabFromPath(pathname: string): Tab {
  if (pathname.endsWith('/plans')) return 'plans'
  if (pathname.endsWith('/activity')) return 'activity'
  return 'admins'
}

const TABS: { id: Tab; label: string; path: string }[] = [
  { id: 'admins', label: 'Admin Users', path: '/admin/settings' },
  { id: 'plans', label: 'Plan Management', path: '/admin/settings/plans' },
  { id: 'activity', label: 'Activity Log', path: '/admin/settings/activity' },
]

export default function AdminSettings() {
  const location = useLocation()
  const navigate = useNavigate()

  const activeTab = getTabFromPath(location.pathname)
  const [editingUser, setEditingUser] = useState<AdminUser | null | undefined>(undefined)

  const showModal = editingUser !== undefined

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-1">
        {TABS.map(({ id, label, path }) => (
          <button
            key={id}
            onClick={() => navigate(path)}
            className={clsx(
              'px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap',
              activeTab === id
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'admins' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => setEditingUser(null)} className="btn-primary">
              <Plus className="w-4 h-4" />
              Add Admin User
            </button>
          </div>
          <AdminUserTable onEdit={(u) => setEditingUser(u)} />
        </div>
      )}

      {activeTab === 'plans' && (
        <div className="space-y-4">
          <div className="card p-4 bg-blue-50 border-blue-200">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> Plan editing is managed server-side. Archiving a plan prevents new signups but does not affect existing subscribers.
            </p>
          </div>
          <PlanManagerTable />
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500">Last 100 actions shown. Logs are capped at 1,000 entries.</p>
          </div>
          <ActivityLogTable />
        </div>
      )}

      {/* Admin User Modal */}
      {showModal && (
        <AdminUserModal
          user={editingUser ?? null}
          onClose={() => setEditingUser(undefined)}
        />
      )}
    </div>
  )
}
