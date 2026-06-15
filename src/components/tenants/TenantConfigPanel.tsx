import type { CarWashTenant, TenantConfig } from '@/types/admin'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { updateTenantConfigWithLog } from '@/store/thunks/announcementThunks'

interface Props {
  tenant: CarWashTenant
}

const CONFIG_LABELS: Record<keyof TenantConfig, { label: string; description: string }> = {
  onlineBooking: { label: 'Online Booking', description: 'Customers can book appointments via the web widget' },
  smsReminders: { label: 'SMS Reminders', description: 'Automated SMS reminders before appointments' },
  loyaltyProgram: { label: 'Loyalty Program', description: 'Points-based rewards system for repeat customers' },
  multipleLocations: { label: 'Multiple Locations', description: 'Manage more than one branch from the CRM' },
  advancedReporting: { label: 'Advanced Reporting', description: 'Cohort analysis, revenue trends, staff reports' },
  apiAccess: { label: 'API Access', description: 'REST API access for custom integrations' },
  customBranding: { label: 'Custom Branding', description: 'Apply brand colors and logo to customer-facing pages' },
  whatsappNotifications: { label: 'WhatsApp Notifications', description: 'Send booking updates via WhatsApp Business' },
}

export default function TenantConfigPanel({ tenant }: Props) {
  const dispatch = useAppDispatch()
  const currentAdminId = useAppSelector((s) => s.adminUsers.currentAdminId)
  const currentAdmin = useAppSelector((s) =>
    s.adminUsers.adminUsers.find((a) => a.id === currentAdminId)
  )

  function handleToggle(key: keyof TenantConfig, value: boolean) {
    if (!currentAdmin) return
    dispatch(
      updateTenantConfigWithLog({
        tenantId: tenant.id,
        tenantName: tenant.name,
        config: { [key]: value },
        configKey: key,
        configValue: value,
        adminId: currentAdmin.id,
        adminName: currentAdmin.name,
      })
    )
  }

  return (
    <div className="space-y-1">
      {(Object.keys(CONFIG_LABELS) as (keyof TenantConfig)[]).map((key) => {
        const { label, description } = CONFIG_LABELS[key]
        const enabled = tenant.config[key]
        return (
          <div
            key={key}
            className="flex items-center justify-between py-3 px-4 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all"
          >
            <div className="flex-1 min-w-0 mr-4">
              <p className="text-sm font-medium text-slate-800">{label}</p>
              <p className="text-xs text-slate-400 mt-0.5">{description}</p>
            </div>
            <button
              onClick={() => handleToggle(key, !enabled)}
              className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${
                enabled ? 'bg-slate-900' : 'bg-slate-200'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                  enabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        )
      })}
    </div>
  )
}
