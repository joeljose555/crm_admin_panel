import { useState } from 'react'
import { X, ChevronRight, ChevronLeft, Check } from 'lucide-react'
import { nanoid } from 'nanoid'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { onboardTenant } from '@/store/thunks/tenantThunks'
import { selectActivePlans } from '@/store/selectors/billingSelectors'
import type { CarWashTenant, TenantConfig } from '@/types/admin'

interface Props {
  onClose: () => void
}

const DEFAULT_CONFIG: TenantConfig = {
  onlineBooking: true,
  smsReminders: true,
  loyaltyProgram: false,
  multipleLocations: false,
  advancedReporting: false,
  apiAccess: false,
  customBranding: false,
  whatsappNotifications: false,
}

const STEPS = ['Basic Info', 'Address', 'Plan', 'Configuration']

export default function CreateTenantModal({ onClose }: Props) {
  const dispatch = useAppDispatch()
  const plans = useAppSelector(selectActivePlans)
  const currentAdminId = useAppSelector((s) => s.adminUsers.currentAdminId)
  const currentAdmin = useAppSelector((s) =>
    s.adminUsers.adminUsers.find((a) => a.id === currentAdminId)
  )

  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)

  const [basic, setBasic] = useState({
    name: '',
    ownerName: '',
    ownerEmail: '',
    ownerPhone: '',
  })

  const [address, setAddress] = useState({
    street: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
  })

  const [selectedPlan, setSelectedPlan] = useState(plans[0]?.id ?? '')
  const [config, setConfig] = useState<TenantConfig>(DEFAULT_CONFIG)

  function generateSlug(name: string) {
    return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
  }

  const canNext =
    step === 0
      ? basic.name && basic.ownerName && basic.ownerEmail && basic.ownerPhone
      : step === 1
        ? address.street && address.city && address.state && address.pincode
        : step === 2
          ? !!selectedPlan
          : true

  async function handleSubmit() {
    if (!currentAdmin) return
    setLoading(true)

    const tenantId = `tenant_${nanoid(8)}`
    const slug = generateSlug(basic.name)
    const now = new Date().toISOString()
    const plan = plans.find((p) => p.id === selectedPlan)!

    const tenant: CarWashTenant = {
      id: tenantId,
      name: basic.name,
      slug,
      ownerName: basic.ownerName,
      ownerEmail: basic.ownerEmail,
      ownerPhone: basic.ownerPhone,
      address: { ...address },
      status: 'trial',
      plan: selectedPlan,
      subscription: {
        planId: selectedPlan,
        startedAt: now,
        renewsAt: new Date(Date.now() + 14 * 86400_000).toISOString(),
        trialEndsAt: new Date(Date.now() + 14 * 86400_000).toISOString(),
        status: 'trial',
      },
      config,
      branding: {
        primaryColor: '#0ea5e9',
        businessName: basic.name,
      },
      metadata: {
        createdAt: now,
        lastActiveAt: now,
        totalBookings: 0,
        totalRevenue: 0,
        bookingsThisMonth: 0,
        revenueThisMonth: 0,
        bookingsLastMonth: 0,
        staffLoginCount: 0,
        healthScore: 50,
      },
      crmUrl: `https://app.yourplatform.com/t/${slug}`,
    }

    try {
      await dispatch(
        onboardTenant({
          tenant,
          adminId: currentAdmin.id,
          adminName: currentAdmin.name,
        })
      )
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Onboard New Tenant</h2>
            <p className="text-xs text-slate-400 mt-0.5">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step progress */}
        <div className="flex px-5 pt-4 gap-1">
          {STEPS.map((s, i) => (
            <div
              key={s}
              className={`flex-1 h-1 rounded-full ${i <= step ? 'bg-slate-900' : 'bg-slate-200'}`}
            />
          ))}
        </div>

        {/* Body */}
        <div className="p-5 min-h-[280px]">
          {/* Step 0: Basic Info */}
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <label className="label">Business Name *</label>
                <input className="input" value={basic.name} onChange={(e) => setBasic({ ...basic, name: e.target.value })} placeholder="Sparkle Car Wash" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Owner Name *</label>
                  <input className="input" value={basic.ownerName} onChange={(e) => setBasic({ ...basic, ownerName: e.target.value })} placeholder="Rahul Gupta" />
                </div>
                <div>
                  <label className="label">Phone *</label>
                  <input className="input" value={basic.ownerPhone} onChange={(e) => setBasic({ ...basic, ownerPhone: e.target.value })} placeholder="+91 98765 43210" />
                </div>
              </div>
              <div>
                <label className="label">Owner Email *</label>
                <input className="input" type="email" value={basic.ownerEmail} onChange={(e) => setBasic({ ...basic, ownerEmail: e.target.value })} placeholder="owner@business.com" />
              </div>
            </div>
          )}

          {/* Step 1: Address */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="label">Street Address *</label>
                <input className="input" value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} placeholder="123, MG Road" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">City *</label>
                  <input className="input" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} placeholder="Bangalore" />
                </div>
                <div>
                  <label className="label">State *</label>
                  <input className="input" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} placeholder="Karnataka" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Pincode *</label>
                  <input className="input" value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} placeholder="560001" maxLength={6} />
                </div>
                <div>
                  <label className="label">Country</label>
                  <input className="input" value={address.country} readOnly />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Plan Selection */}
          {step === 2 && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 mb-2">Tenant starts on a 14-day free trial of the selected plan.</p>
              {plans.map((plan) => (
                <label
                  key={plan.id}
                  className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-all ${
                    selectedPlan === plan.id
                      ? 'border-slate-900 bg-slate-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="plan"
                    value={plan.id}
                    checked={selectedPlan === plan.id}
                    onChange={() => setSelectedPlan(plan.id)}
                    className="mt-0.5"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-900">{plan.name}</p>
                      <p className="text-sm font-bold text-slate-900">₹{plan.price.toLocaleString('en-IN')}/mo</p>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">{plan.features.slice(0, 2).join(' · ')}</p>
                  </div>
                </label>
              ))}
            </div>
          )}

          {/* Step 3: Configuration */}
          {step === 3 && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 mb-2">These can be changed at any time from the tenant's config panel.</p>
              {(Object.keys(DEFAULT_CONFIG) as (keyof TenantConfig)[]).map((key) => (
                <label key={key} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0 cursor-pointer">
                  <span className="text-sm text-slate-700">
                    {key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}
                  </span>
                  <input
                    type="checkbox"
                    checked={config[key]}
                    onChange={(e) => setConfig({ ...config, [key]: e.target.checked })}
                    className="w-4 h-4 accent-slate-900"
                  />
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-4 border-t border-slate-200">
          <button
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 0}
            className="btn-secondary disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          {step < STEPS.length - 1 ? (
            <button onClick={() => setStep((s) => s + 1)} disabled={!canNext} className="btn-primary disabled:opacity-40">
              Continue
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} className="btn-primary">
              <Check className="w-4 h-4" />
              {loading ? 'Creating…' : 'Create Tenant'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
