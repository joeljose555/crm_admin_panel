import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  CreditCard,
  MessageSquare,
  Megaphone,
  Settings,
  Car,
  LogOut,
  ChevronRight,
} from 'lucide-react'
import { clsx } from 'clsx'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { clearCurrentAdmin } from '@/store/slices/adminUserSlice'

const navItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Network Overview', exact: true },
  { to: '/admin/tenants', icon: Building2, label: 'Tenants' },
  { to: '/admin/billing', icon: CreditCard, label: 'Billing' },
  { to: '/admin/support', icon: MessageSquare, label: 'Support' },
  { to: '/admin/announcements', icon: Megaphone, label: 'Announcements' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
]

const roleBadgeColor: Record<string, string> = {
  super_admin: 'bg-amber-500/20 text-amber-300',
  admin: 'bg-blue-500/20 text-blue-300',
  support: 'bg-emerald-500/20 text-emerald-300',
  finance: 'bg-purple-500/20 text-purple-300',
}

const roleLabel: Record<string, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  support: 'Support',
  finance: 'Finance',
}

export default function AdminSidebar() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const currentAdminId = useAppSelector((state) => state.adminUsers.currentAdminId)
  const currentAdmin = useAppSelector((state) =>
    state.adminUsers.adminUsers.find((a) => a.id === currentAdminId)
  )

  function handleLogout() {
    dispatch(clearCurrentAdmin())
    navigate('/admin/login', { replace: true })
  }

  return (
    <aside className="fixed inset-y-0 left-0 w-64 bg-admin-dark flex flex-col z-30 overflow-hidden">
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-admin-dark-border">
        <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
          <Car className="w-4 h-4 text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-white font-semibold text-sm leading-tight">CarWash Admin</p>
          <p className="text-slate-400 text-xs">Network Portal</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            className={({ isActive }) =>
              clsx(
                'admin-sidebar-link',
                isActive && 'active'
              )
            }
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            <span className="flex-1 truncate">{label}</span>
            <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </NavLink>
        ))}
      </nav>

      {/* Admin user info */}
      <div className="border-t border-admin-dark-border px-3 py-3">
        {currentAdmin && (
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg">
            <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-semibold">
                {currentAdmin.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-medium truncate">{currentAdmin.name}</p>
              <span
                className={clsx(
                  'inline-block px-1.5 py-0.5 rounded text-2xs font-semibold mt-0.5',
                  roleBadgeColor[currentAdmin.role] ?? 'bg-slate-500/20 text-slate-300'
                )}
              >
                {roleLabel[currentAdmin.role] ?? currentAdmin.role}
              </span>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
