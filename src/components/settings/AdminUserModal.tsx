import { useState } from 'react'
import { X } from 'lucide-react'
import { nanoid } from 'nanoid'
import type { AdminUser, AdminRole, AdminPermission } from '@/types/admin'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { addAdminUser, updateAdminUser } from '@/store/slices/adminUserSlice'

interface Props {
  user: AdminUser | null
  onClose: () => void
}

const ALL_PERMISSIONS: AdminPermission[] = [
  'manage_tenants',
  'manage_billing',
  'manage_admins',
  'view_activity',
  'manage_support',
  'send_announcements',
  'view_reports',
]

const ROLE_DEFAULTS: Record<AdminRole, AdminPermission[]> = {
  super_admin: [...ALL_PERMISSIONS],
  admin: ['manage_tenants', 'manage_billing', 'view_activity', 'manage_support', 'send_announcements', 'view_reports'],
  support: ['manage_support', 'view_activity', 'view_reports'],
  finance: ['manage_billing', 'view_activity', 'view_reports'],
}

export default function AdminUserModal({ user, onClose }: Props) {
  const dispatch = useAppDispatch()
  const isEdit = !!user

  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [role, setRole] = useState<AdminRole>(user?.role ?? 'support')
  const [permissions, setPermissions] = useState<AdminPermission[]>(
    user?.permissions ?? ROLE_DEFAULTS['support']
  )

  function handleRoleChange(r: AdminRole) {
    setRole(r)
    setPermissions(ROLE_DEFAULTS[r])
  }

  function togglePermission(p: AdminPermission) {
    setPermissions((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    )
  }

  function handleSave() {
    if (!name.trim() || !email.trim()) return

    if (isEdit && user) {
      dispatch(updateAdminUser({ id: user.id, name, email, role, permissions }))
    } else {
      dispatch(
        addAdminUser({
          id: `admin_${nanoid(8)}`,
          name,
          email,
          role,
          permissions,
          createdAt: new Date().toISOString(),
          isActive: true,
        })
      )
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            {isEdit ? 'Edit Admin User' : 'Add Admin User'}
          </h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Full Name *</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Rahul Sharma" />
            </div>
            <div>
              <label className="label">Role *</label>
              <select className="input" value={role} onChange={(e) => handleRoleChange(e.target.value as AdminRole)}>
                <option value="super_admin">Super Admin</option>
                <option value="admin">Admin</option>
                <option value="support">Support</option>
                <option value="finance">Finance</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Email *</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@carwash.com" />
          </div>

          <div>
            <label className="label">Permissions</label>
            <div className="space-y-1.5 mt-1">
              {ALL_PERMISSIONS.map((p) => (
                <label key={p} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={permissions.includes(p)}
                    onChange={() => togglePermission(p)}
                    className="accent-slate-900"
                  />
                  <span className="text-xs text-slate-700">
                    {p.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-slate-200">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button
            onClick={handleSave}
            disabled={!name.trim() || !email.trim()}
            className="btn-primary disabled:opacity-50"
          >
            {isEdit ? 'Save Changes' : 'Add Admin'}
          </button>
        </div>
      </div>
    </div>
  )
}
