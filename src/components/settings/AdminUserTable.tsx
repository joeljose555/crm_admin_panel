import { format, parseISO } from 'date-fns'
import type { AdminUser } from '@/types/admin'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { deactivateAdmin } from '@/store/slices/adminUserSlice'
import { clsx } from 'clsx'

interface Props {
  onEdit: (user: AdminUser) => void
}

const ROLE_BADGE: Record<string, string> = {
  super_admin: 'bg-amber-100 text-amber-700',
  admin: 'bg-blue-100 text-blue-700',
  support: 'bg-emerald-100 text-emerald-700',
  finance: 'bg-purple-100 text-purple-700',
}

const ROLE_LABEL: Record<string, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  support: 'Support',
  finance: 'Finance',
}

export default function AdminUserTable({ onEdit }: Props) {
  const dispatch = useAppDispatch()
  const adminUsers = useAppSelector((s) => s.adminUsers.adminUsers)
  const currentAdminId = useAppSelector((s) => s.adminUsers.currentAdminId)

  function handleDeactivate(user: AdminUser) {
    if (user.id === currentAdminId) {
      alert('You cannot deactivate your own account.')
      return
    }
    if (window.confirm(`Deactivate ${user.name}? They will lose access immediately.`)) {
      dispatch(deactivateAdmin(user.id))
    }
  }

  return (
    <div className="card overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            <th className="table-header">Admin User</th>
            <th className="table-header">Role</th>
            <th className="table-header hidden md:table-cell">Permissions</th>
            <th className="table-header hidden lg:table-cell">Last Login</th>
            <th className="table-header">Status</th>
            <th className="table-header w-24">Actions</th>
          </tr>
        </thead>
        <tbody>
          {adminUsers.map((user) => (
            <tr key={user.id} className="table-row">
              <td className="table-cell">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-bold">
                      {user.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{user.name}</p>
                    <p className="text-xs text-slate-400">{user.email}</p>
                  </div>
                  {user.id === currentAdminId && (
                    <span className="text-2xs bg-slate-900 text-white px-1.5 py-0.5 rounded">You</span>
                  )}
                </div>
              </td>
              <td className="table-cell">
                <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded-full', ROLE_BADGE[user.role] ?? 'bg-slate-100 text-slate-600')}>
                  {ROLE_LABEL[user.role] ?? user.role}
                </span>
              </td>
              <td className="table-cell hidden md:table-cell">
                <span className="text-xs text-slate-400">{user.permissions.length} permissions</span>
              </td>
              <td className="table-cell hidden lg:table-cell text-xs text-slate-400">
                {user.lastLoginAt ? format(parseISO(user.lastLoginAt), 'dd MMM, HH:mm') : 'Never'}
              </td>
              <td className="table-cell">
                <span className={clsx(
                  'text-2xs font-semibold px-2 py-0.5 rounded-full',
                  user.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'
                )}>
                  {user.isActive ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="table-cell">
                <div className="flex items-center gap-1">
                  <button onClick={() => onEdit(user)} className="text-2xs px-2 py-1 border border-slate-200 rounded text-slate-600 hover:bg-slate-50 transition-colors">
                    Edit
                  </button>
                  {user.id !== currentAdminId && user.isActive && (
                    <button onClick={() => handleDeactivate(user)} className="text-2xs px-2 py-1 border border-red-200 rounded text-red-600 hover:bg-red-50 transition-colors">
                      Disable
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
