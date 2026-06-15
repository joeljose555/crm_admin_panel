import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom'
import { useAppSelector } from '@/store/hooks'
import AdminShell from '@/components/layout/AdminShell'
import AdminLogin from '@/pages/AdminLogin'
import NetworkOverview from '@/pages/NetworkOverview'
import Tenants from '@/pages/Tenants'
import TenantDetail from '@/pages/TenantDetail'
import Billing from '@/pages/Billing'
import Support from '@/pages/Support'
import Announcements from '@/pages/Announcements'
import AdminSettings from '@/pages/AdminSettings'

function AdminRouteGuard() {
  const currentAdminId = useAppSelector((state) => state.adminUsers.currentAdminId)

  if (!currentAdminId) {
    return <Navigate to="/admin/login" replace />
  }

  return <Outlet />
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/admin" replace />,
  },
  {
    path: '/admin/login',
    element: <AdminLogin />,
  },
  {
    path: '/admin',
    element: <AdminRouteGuard />,
    children: [
      {
        element: <AdminShell />,
        children: [
          { index: true, element: <NetworkOverview /> },
          { path: 'tenants', element: <Tenants /> },
          { path: 'tenants/:id', element: <TenantDetail /> },
          { path: 'tenants/:id/config', element: <TenantDetail /> },
          { path: 'tenants/:id/billing', element: <TenantDetail /> },
          { path: 'billing', element: <Billing /> },
          { path: 'support', element: <Support /> },
          { path: 'support/:ticketId', element: <Support /> },
          { path: 'announcements', element: <Announcements /> },
          { path: 'settings', element: <AdminSettings /> },
          { path: 'settings/plans', element: <AdminSettings /> },
          { path: 'settings/activity', element: <AdminSettings /> },
        ],
      },
    ],
  },
])
