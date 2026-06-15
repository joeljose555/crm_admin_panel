import { Outlet, useLocation } from 'react-router-dom'
import AdminSidebar from './AdminSidebar'
import AdminTopBar from './AdminTopBar'

const PAGE_TITLES: Record<string, { title: string; subtitle?: string }> = {
  '/admin': { title: 'Network Overview', subtitle: 'Real-time health of your car wash network' },
  '/admin/tenants': { title: 'Tenants', subtitle: 'Manage all tenant accounts' },
  '/admin/billing': { title: 'Billing', subtitle: 'Invoices, plans, and revenue' },
  '/admin/support': { title: 'Support', subtitle: 'Customer support tickets' },
  '/admin/announcements': { title: 'Announcements', subtitle: 'Broadcast messages to tenants' },
  '/admin/settings': { title: 'Settings', subtitle: 'Admin users and platform configuration' },
  '/admin/settings/plans': { title: 'Settings', subtitle: 'Plan management' },
  '/admin/settings/activity': { title: 'Settings', subtitle: 'Activity log' },
}

function getPageMeta(pathname: string) {
  // Exact match first
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname]

  // TenantDetail
  if (pathname.startsWith('/admin/tenants/')) {
    return { title: 'Tenant Detail', subtitle: 'Tenant profile and management' }
  }

  if (pathname.startsWith('/admin/support/')) {
    return { title: 'Support', subtitle: 'Customer support tickets' }
  }

  return { title: 'Admin Portal' }
}

export default function AdminShell() {
  const { pathname } = useLocation()
  const { title, subtitle } = getPageMeta(pathname)

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminSidebar />

      {/* Main content offset by sidebar width */}
      <div className="pl-64 flex flex-col min-h-screen">
        <AdminTopBar title={title} subtitle={subtitle} />

        <main className="flex-1 p-6">
          <div className="max-w-8xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
