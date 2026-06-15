import { subDays, subMonths } from 'date-fns'
import type {
  CarWashTenant,
  SubscriptionPlan,
  AdminUser,
  Invoice,
  SupportTicket,
  Announcement,
  ActivityLog,
} from '@/types/admin'
import { setTenants } from '@/store/slices/tenantSlice'
import { setPlans, setInvoices } from '@/store/slices/billingSlice'
import { setLogs } from '@/store/slices/activitySlice'
import { setTickets } from '@/store/slices/supportSlice'
import { setAnnouncements } from '@/store/slices/announcementSlice'
import { setAdminUsers } from '@/store/slices/adminUserSlice'

// Use a loose dispatch type to avoid circular dependency with @/store
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Dispatch = (action: any) => any

const iso = (d: Date) => d.toISOString()
const daysAgo = (n: number) => subDays(new Date(), n)
const monthsAgo = (n: number) => subMonths(new Date(), n)

// ─── Credentials (mock only — backend handles real auth) ─────────────────────

export const MOCK_CREDENTIALS: Record<string, string> = {
  'rahul@carwashadmin.com': 'admin123',
  'priya@carwashadmin.com': 'admin123',
  'arjun@carwashadmin.com': 'admin123',
  'deepa@carwashadmin.com': 'admin123',
}

// ─── Plans ────────────────────────────────────────────────────────────────────

export const mockPlans: SubscriptionPlan[] = [
  {
    id: 'plan_starter',
    name: 'Starter',
    price: 2999,
    billingCycle: 'monthly',
    limits: { maxStaff: 3, maxBays: 2, maxBookingsPerDay: 50, smsQuota: 200, storageGB: 5 },
    features: ['Online Booking', 'SMS Reminders', 'Basic Reports', 'Email Support'],
  },
  {
    id: 'plan_growth',
    name: 'Growth',
    price: 5999,
    billingCycle: 'monthly',
    limits: { maxStaff: 8, maxBays: 5, maxBookingsPerDay: 150, smsQuota: 800, storageGB: 20 },
    features: [
      'Online Booking',
      'SMS Reminders',
      'WhatsApp Notifications',
      'Loyalty Program',
      'Advanced Reports',
      'Priority Support',
    ],
  },
  {
    id: 'plan_pro',
    name: 'Pro',
    price: 9999,
    billingCycle: 'monthly',
    limits: { maxStaff: 20, maxBays: 12, maxBookingsPerDay: 400, smsQuota: 2500, storageGB: 50 },
    features: [
      'All Growth features',
      'Multiple Locations',
      'API Access',
      'Custom Branding',
      'Dedicated Support',
      'Advanced Analytics',
    ],
  },
  {
    id: 'plan_enterprise',
    name: 'Enterprise',
    price: 19999,
    billingCycle: 'monthly',
    limits: { maxStaff: 100, maxBays: 50, maxBookingsPerDay: 2000, smsQuota: 10000, storageGB: 200 },
    features: [
      'All Pro features',
      'Unlimited Locations',
      'SLA Guarantee',
      'Custom Integrations',
      'Account Manager',
      'On-site Training',
    ],
  },
]

// ─── Admin Users ──────────────────────────────────────────────────────────────

export const mockAdminUsers: AdminUser[] = [
  {
    id: 'admin_001',
    email: 'rahul@carwashadmin.com',
    name: 'Rahul Sharma',
    role: 'super_admin',
    permissions: [
      'manage_tenants',
      'manage_billing',
      'manage_admins',
      'view_activity',
      'manage_support',
      'send_announcements',
      'view_reports',
    ],
    createdAt: iso(monthsAgo(12)),
    lastLoginAt: iso(daysAgo(0)),
    isActive: true,
  },
  {
    id: 'admin_002',
    email: 'priya@carwashadmin.com',
    name: 'Priya Patel',
    role: 'admin',
    permissions: [
      'manage_tenants',
      'manage_billing',
      'view_activity',
      'manage_support',
      'send_announcements',
      'view_reports',
    ],
    createdAt: iso(monthsAgo(10)),
    lastLoginAt: iso(daysAgo(1)),
    isActive: true,
  },
  {
    id: 'admin_003',
    email: 'arjun@carwashadmin.com',
    name: 'Arjun Mehta',
    role: 'support',
    permissions: ['manage_support', 'view_activity', 'view_reports'],
    createdAt: iso(monthsAgo(8)),
    lastLoginAt: iso(daysAgo(0)),
    isActive: true,
  },
  {
    id: 'admin_004',
    email: 'deepa@carwashadmin.com',
    name: 'Deepa Reddy',
    role: 'finance',
    permissions: ['manage_billing', 'view_activity', 'view_reports'],
    createdAt: iso(monthsAgo(6)),
    lastLoginAt: iso(daysAgo(2)),
    isActive: true,
  },
]

// ─── Tenants ─────────────────────────────────────────────────────────────────

const makeSub = (planId: string, status: 'active' | 'trial' | 'canceled' | 'past_due', trialEnd?: Date) => ({
  planId,
  startedAt: iso(monthsAgo(6)),
  renewsAt: iso(subDays(new Date(), -30)),
  trialEndsAt: trialEnd ? iso(trialEnd) : undefined,
  status,
})

const makeConfig = (overrides: Partial<CarWashTenant['config']> = {}): CarWashTenant['config'] => ({
  onlineBooking: true,
  smsReminders: true,
  loyaltyProgram: false,
  multipleLocations: false,
  advancedReporting: false,
  apiAccess: false,
  customBranding: false,
  whatsappNotifications: false,
  ...overrides,
})

export const mockTenants: CarWashTenant[] = [
  // ── Active tenants ─────────────────────────────────────────────────────────
  {
    id: 'tenant_001',
    name: 'Sparkle Car Wash',
    slug: 'sparkle-koramangala',
    ownerName: 'Vikram Nair',
    ownerEmail: 'vikram@sparkle.in',
    ownerPhone: '+91 98765 43210',
    address: { street: '12, 80 Feet Rd', city: 'Bangalore', state: 'Karnataka', pincode: '560034', country: 'India' },
    status: 'active',
    plan: 'plan_pro',
    subscription: makeSub('plan_pro', 'active'),
    config: makeConfig({ loyaltyProgram: true, advancedReporting: true, customBranding: true }),
    branding: { primaryColor: '#0ea5e9', businessName: 'Sparkle Car Wash', tagline: 'Shine Like New' },
    metadata: {
      createdAt: iso(monthsAgo(18)),
      lastActiveAt: iso(daysAgo(0)),
      totalBookings: 4820,
      totalRevenue: 2410000,
      bookingsThisMonth: 312,
      revenueThisMonth: 156000,
      bookingsLastMonth: 295,
      staffLoginCount: 28,
      healthScore: 91,
    },
    crmUrl: 'https://app.yourplatform.com/t/sparkle-koramangala',
  },
  {
    id: 'tenant_002',
    name: 'Quick Shine Auto',
    slug: 'quick-shine-andheri',
    ownerName: 'Rohan Shah',
    ownerEmail: 'rohan@quickshine.in',
    ownerPhone: '+91 97654 32109',
    address: { street: '45, Veera Desai Rd', city: 'Mumbai', state: 'Maharashtra', pincode: '400053', country: 'India' },
    status: 'active',
    plan: 'plan_growth',
    subscription: makeSub('plan_growth', 'active'),
    config: makeConfig({ loyaltyProgram: true, whatsappNotifications: true }),
    branding: { primaryColor: '#8b5cf6', businessName: 'Quick Shine Auto', tagline: 'Fast, Clean, Done' },
    metadata: {
      createdAt: iso(monthsAgo(14)),
      lastActiveAt: iso(daysAgo(1)),
      totalBookings: 2940,
      totalRevenue: 882000,
      bookingsThisMonth: 178,
      revenueThisMonth: 53400,
      bookingsLastMonth: 165,
      staffLoginCount: 22,
      healthScore: 84,
    },
    crmUrl: 'https://app.yourplatform.com/t/quick-shine-andheri',
  },
  {
    id: 'tenant_003',
    name: 'FreshWheel Auto Spa',
    slug: 'freshwheel-delhi',
    ownerName: 'Aarti Kapoor',
    ownerEmail: 'aarti@freshwheel.in',
    ownerPhone: '+91 96543 21098',
    address: { street: 'Block A, Connaught Place', city: 'Delhi', state: 'Delhi', pincode: '110001', country: 'India' },
    status: 'active',
    plan: 'plan_enterprise',
    subscription: makeSub('plan_enterprise', 'active'),
    config: makeConfig({ loyaltyProgram: true, multipleLocations: true, advancedReporting: true, apiAccess: true, customBranding: true, whatsappNotifications: true }),
    branding: { primaryColor: '#f59e0b', businessName: 'FreshWheel Auto Spa', tagline: 'Premium Detailing' },
    metadata: {
      createdAt: iso(monthsAgo(24)),
      lastActiveAt: iso(daysAgo(0)),
      totalBookings: 8640,
      totalRevenue: 6048000,
      bookingsThisMonth: 520,
      revenueThisMonth: 364000,
      bookingsLastMonth: 498,
      staffLoginCount: 45,
      healthScore: 96,
    },
    crmUrl: 'https://app.yourplatform.com/t/freshwheel-delhi',
  },
  {
    id: 'tenant_004',
    name: 'AutoGleam',
    slug: 'autogleam-chennai',
    ownerName: 'Suresh Kumar',
    ownerEmail: 'suresh@autogleam.in',
    ownerPhone: '+91 95432 10987',
    address: { street: '78, Anna Salai', city: 'Chennai', state: 'Tamil Nadu', pincode: '600017', country: 'India' },
    status: 'active',
    plan: 'plan_starter',
    subscription: makeSub('plan_starter', 'active'),
    config: makeConfig(),
    branding: { primaryColor: '#10b981', businessName: 'AutoGleam', tagline: 'Clean Cars, Happy Owners' },
    metadata: {
      createdAt: iso(monthsAgo(9)),
      lastActiveAt: iso(daysAgo(3)),
      totalBookings: 980,
      totalRevenue: 196000,
      bookingsThisMonth: 62,
      revenueThisMonth: 12400,
      bookingsLastMonth: 78,
      staffLoginCount: 8,
      healthScore: 55,
    },
    crmUrl: 'https://app.yourplatform.com/t/autogleam-chennai',
  },
  {
    id: 'tenant_005',
    name: 'ShineUp Car Spa',
    slug: 'shineup-hyderabad',
    ownerName: 'Kavitha Reddy',
    ownerEmail: 'kavitha@shineup.in',
    ownerPhone: '+91 94321 09876',
    address: { street: '33, Road No.12, Banjara Hills', city: 'Hyderabad', state: 'Telangana', pincode: '500034', country: 'India' },
    status: 'active',
    plan: 'plan_growth',
    subscription: makeSub('plan_growth', 'active'),
    config: makeConfig({ loyaltyProgram: true, whatsappNotifications: true }),
    branding: { primaryColor: '#ec4899', businessName: 'ShineUp Car Spa', tagline: 'Luxury on a Budget' },
    metadata: {
      createdAt: iso(monthsAgo(11)),
      lastActiveAt: iso(daysAgo(0)),
      totalBookings: 2100,
      totalRevenue: 630000,
      bookingsThisMonth: 145,
      revenueThisMonth: 43500,
      bookingsLastMonth: 138,
      staffLoginCount: 19,
      healthScore: 82,
    },
    crmUrl: 'https://app.yourplatform.com/t/shineup-hyderabad',
  },
  {
    id: 'tenant_006',
    name: 'Turbo Wash',
    slug: 'turbo-wash-pune',
    ownerName: 'Amol Desai',
    ownerEmail: 'amol@turbowash.in',
    ownerPhone: '+91 93210 98765',
    address: { street: '5, FC Road, Kothrud', city: 'Pune', state: 'Maharashtra', pincode: '411038', country: 'India' },
    status: 'active',
    plan: 'plan_pro',
    subscription: makeSub('plan_pro', 'active'),
    config: makeConfig({ loyaltyProgram: true, advancedReporting: true, customBranding: true, apiAccess: true }),
    branding: { primaryColor: '#f97316', businessName: 'Turbo Wash', tagline: 'Speed Meets Shine' },
    metadata: {
      createdAt: iso(monthsAgo(16)),
      lastActiveAt: iso(daysAgo(1)),
      totalBookings: 3560,
      totalRevenue: 1602000,
      bookingsThisMonth: 240,
      revenueThisMonth: 108000,
      bookingsLastMonth: 228,
      staffLoginCount: 31,
      healthScore: 89,
    },
    crmUrl: 'https://app.yourplatform.com/t/turbo-wash-pune',
  },
  {
    id: 'tenant_015',
    name: 'UltraClean Auto',
    slug: 'ultraclean-jayanagar',
    ownerName: 'Ranjith Shetty',
    ownerEmail: 'ranjith@ultraclean.in',
    ownerPhone: '+91 92109 87654',
    address: { street: '19, 9th Block, Jayanagar', city: 'Bangalore', state: 'Karnataka', pincode: '560041', country: 'India' },
    status: 'active',
    plan: 'plan_enterprise',
    subscription: makeSub('plan_enterprise', 'active'),
    config: makeConfig({ loyaltyProgram: true, multipleLocations: true, advancedReporting: true, apiAccess: true, customBranding: true, whatsappNotifications: true }),
    branding: { primaryColor: '#6366f1', businessName: 'UltraClean Auto', tagline: 'Beyond Clean' },
    metadata: {
      createdAt: iso(monthsAgo(20)),
      lastActiveAt: iso(daysAgo(0)),
      totalBookings: 7320,
      totalRevenue: 5124000,
      bookingsThisMonth: 460,
      revenueThisMonth: 322000,
      bookingsLastMonth: 445,
      staffLoginCount: 52,
      healthScore: 94,
    },
    crmUrl: 'https://app.yourplatform.com/t/ultraclean-jayanagar',
  },
  // ── Trial tenants ──────────────────────────────────────────────────────────
  {
    id: 'tenant_007',
    name: 'CrystalClear Auto',
    slug: 'crystalclear-whitefield',
    ownerName: 'Deepak Pillai',
    ownerEmail: 'deepak@crystalclear.in',
    ownerPhone: '+91 91098 76543',
    address: { street: '88, Whitefield Main Rd', city: 'Bangalore', state: 'Karnataka', pincode: '560066', country: 'India' },
    status: 'trial',
    plan: 'plan_growth',
    subscription: makeSub('plan_growth', 'trial', subDays(new Date(), -4)),
    config: makeConfig({ whatsappNotifications: true }),
    branding: { primaryColor: '#06b6d4', businessName: 'CrystalClear Auto', tagline: 'See Through the Shine' },
    metadata: {
      createdAt: iso(daysAgo(10)),
      lastActiveAt: iso(daysAgo(1)),
      totalBookings: 48,
      totalRevenue: 9600,
      bookingsThisMonth: 48,
      revenueThisMonth: 9600,
      bookingsLastMonth: 0,
      staffLoginCount: 12,
      healthScore: 65,
    },
    crmUrl: 'https://app.yourplatform.com/t/crystalclear-whitefield',
  },
  {
    id: 'tenant_008',
    name: 'SpeedyWash',
    slug: 'speedywash-powai',
    ownerName: 'Nilesh Joshi',
    ownerEmail: 'nilesh@speedywash.in',
    ownerPhone: '+91 90987 65432',
    address: { street: '21, Hiranandani Gardens', city: 'Mumbai', state: 'Maharashtra', pincode: '400076', country: 'India' },
    status: 'trial',
    plan: 'plan_starter',
    subscription: makeSub('plan_starter', 'trial', subDays(new Date(), -1)),
    config: makeConfig(),
    branding: { primaryColor: '#84cc16', businessName: 'SpeedyWash', tagline: 'Fast & Spotless' },
    metadata: {
      createdAt: iso(daysAgo(13)),
      lastActiveAt: iso(daysAgo(2)),
      totalBookings: 28,
      totalRevenue: 5600,
      bookingsThisMonth: 28,
      revenueThisMonth: 5600,
      bookingsLastMonth: 0,
      staffLoginCount: 6,
      healthScore: 58,
    },
    crmUrl: 'https://app.yourplatform.com/t/speedywash-powai',
  },
  {
    id: 'tenant_009',
    name: 'EliteShine',
    slug: 'eliteshine-hauz-khas',
    ownerName: 'Preethi Arora',
    ownerEmail: 'preethi@eliteshine.in',
    ownerPhone: '+91 89876 54321',
    address: { street: '7, Hauz Khas Village', city: 'Delhi', state: 'Delhi', pincode: '110016', country: 'India' },
    status: 'trial',
    plan: 'plan_pro',
    subscription: makeSub('plan_pro', 'trial', subDays(new Date(), -6)),
    config: makeConfig({ loyaltyProgram: true, customBranding: true }),
    branding: { primaryColor: '#a78bfa', businessName: 'EliteShine', tagline: 'Elite Treatment Every Time' },
    metadata: {
      createdAt: iso(daysAgo(8)),
      lastActiveAt: iso(daysAgo(0)),
      totalBookings: 72,
      totalRevenue: 21600,
      bookingsThisMonth: 72,
      revenueThisMonth: 21600,
      bookingsLastMonth: 0,
      staffLoginCount: 18,
      healthScore: 70,
    },
    crmUrl: 'https://app.yourplatform.com/t/eliteshine-hauz-khas',
  },
  // ── Suspended tenants ──────────────────────────────────────────────────────
  {
    id: 'tenant_010',
    name: 'RainDrop Car Spa',
    slug: 'raindrop-hsr',
    ownerName: 'Kiran Gowda',
    ownerEmail: 'kiran@raindrop.in',
    ownerPhone: '+91 88765 43210',
    address: { street: '14, 27th Main, HSR Layout', city: 'Bangalore', state: 'Karnataka', pincode: '560102', country: 'India' },
    status: 'suspended',
    plan: 'plan_pro',
    subscription: makeSub('plan_pro', 'past_due'),
    config: makeConfig({ loyaltyProgram: true }),
    branding: { primaryColor: '#0f766e', businessName: 'RainDrop Car Spa', tagline: 'Fresh as Rain' },
    metadata: {
      createdAt: iso(monthsAgo(15)),
      lastActiveAt: iso(daysAgo(18)),
      totalBookings: 2840,
      totalRevenue: 1136000,
      bookingsThisMonth: 0,
      revenueThisMonth: 0,
      bookingsLastMonth: 142,
      staffLoginCount: 2,
      healthScore: 18,
    },
    crmUrl: 'https://app.yourplatform.com/t/raindrop-hsr',
    suspendReason: 'Payment overdue for 45 days',
    suspendedAt: iso(daysAgo(15)),
  },
  {
    id: 'tenant_011',
    name: 'GlossyWheels',
    slug: 'glossywheels-juhu',
    ownerName: 'Meera Iyer',
    ownerEmail: 'meera@glossywheels.in',
    ownerPhone: '+91 87654 32109',
    address: { street: '3, Juhu Tara Rd', city: 'Mumbai', state: 'Maharashtra', pincode: '400049', country: 'India' },
    status: 'suspended',
    plan: 'plan_growth',
    subscription: makeSub('plan_growth', 'past_due'),
    config: makeConfig(),
    branding: { primaryColor: '#7c3aed', businessName: 'GlossyWheels', tagline: 'Mirror Finish Guaranteed' },
    metadata: {
      createdAt: iso(monthsAgo(12)),
      lastActiveAt: iso(daysAgo(25)),
      totalBookings: 1560,
      totalRevenue: 468000,
      bookingsThisMonth: 0,
      revenueThisMonth: 0,
      bookingsLastMonth: 65,
      staffLoginCount: 1,
      healthScore: 12,
    },
    crmUrl: 'https://app.yourplatform.com/t/glossywheels-juhu',
    suspendReason: 'Owner requested temporary suspension',
    suspendedAt: iso(daysAgo(22)),
  },
  // ── Churned tenants ───────────────────────────────────────────────────────
  {
    id: 'tenant_012',
    name: 'PearlWash',
    slug: 'pearlwash-anna-nagar',
    ownerName: 'Ganesh Babu',
    ownerEmail: 'ganesh@pearlwash.in',
    ownerPhone: '+91 86543 21098',
    address: { street: '55, 5th Ave, Anna Nagar', city: 'Chennai', state: 'Tamil Nadu', pincode: '600040', country: 'India' },
    status: 'churned',
    plan: 'plan_starter',
    subscription: makeSub('plan_starter', 'canceled'),
    config: makeConfig(),
    branding: { primaryColor: '#64748b', businessName: 'PearlWash', tagline: '' },
    metadata: {
      createdAt: iso(monthsAgo(10)),
      lastActiveAt: iso(daysAgo(45)),
      totalBookings: 620,
      totalRevenue: 93000,
      bookingsThisMonth: 0,
      revenueThisMonth: 0,
      bookingsLastMonth: 0,
      staffLoginCount: 0,
      healthScore: 4,
    },
    crmUrl: 'https://app.yourplatform.com/t/pearlwash-anna-nagar',
  },
  {
    id: 'tenant_013',
    name: 'AquaShine',
    slug: 'aquashine-gachibowli',
    ownerName: 'Srinivas Rao',
    ownerEmail: 'srinivas@aquashine.in',
    ownerPhone: '+91 85432 10987',
    address: { street: '101, Financial District', city: 'Hyderabad', state: 'Telangana', pincode: '500032', country: 'India' },
    status: 'churned',
    plan: 'plan_growth',
    subscription: makeSub('plan_growth', 'canceled'),
    config: makeConfig(),
    branding: { primaryColor: '#334155', businessName: 'AquaShine', tagline: '' },
    metadata: {
      createdAt: iso(monthsAgo(7)),
      lastActiveAt: iso(daysAgo(38)),
      totalBookings: 840,
      totalRevenue: 252000,
      bookingsThisMonth: 0,
      revenueThisMonth: 0,
      bookingsLastMonth: 0,
      staffLoginCount: 0,
      healthScore: 3,
    },
    crmUrl: 'https://app.yourplatform.com/t/aquashine-gachibowli',
  },
  // ── Pending setup ─────────────────────────────────────────────────────────
  {
    id: 'tenant_014',
    name: 'FoamFresh Auto',
    slug: 'foamfresh-koregaon',
    ownerName: 'Sachin Patil',
    ownerEmail: 'sachin@foamfresh.in',
    ownerPhone: '+91 84321 09876',
    address: { street: '26, Lane 4, Koregaon Park', city: 'Pune', state: 'Maharashtra', pincode: '411001', country: 'India' },
    status: 'pending_setup',
    plan: 'plan_pro',
    subscription: makeSub('plan_pro', 'trial', subDays(new Date(), -14)),
    config: makeConfig(),
    branding: { primaryColor: '#0ea5e9', businessName: 'FoamFresh Auto', tagline: 'Foam to Perfection' },
    metadata: {
      createdAt: iso(daysAgo(2)),
      lastActiveAt: iso(daysAgo(2)),
      totalBookings: 0,
      totalRevenue: 0,
      bookingsThisMonth: 0,
      revenueThisMonth: 0,
      bookingsLastMonth: 0,
      staffLoginCount: 0,
      healthScore: 30,
    },
    crmUrl: 'https://app.yourplatform.com/t/foamfresh-koregaon',
  },
]

// ─── Invoices (30 total — 2 per tenant) ──────────────────────────────────────

function makeInvoice(
  id: string,
  tenantId: string,
  num: string,
  amount: number,
  status: Invoice['status'],
  issuedAt: Date,
  dueAt: Date,
  paidAt?: Date
): Invoice {
  return {
    id,
    invoiceNumber: num,
    tenantId,
    amount,
    status,
    issuedAt: iso(issuedAt),
    dueAt: iso(dueAt),
    paidAt: paidAt ? iso(paidAt) : undefined,
    items: [
      { description: 'Monthly Subscription', quantity: 1, unitPrice: amount },
    ],
  }
}

export const mockInvoices: Invoice[] = [
  // tenant_001 — Pro ₹9,999
  makeInvoice('inv_001', 'tenant_001', 'INV-2024-001', 9999, 'paid', monthsAgo(2), monthsAgo(2), daysAgo(55)),
  makeInvoice('inv_002', 'tenant_001', 'INV-2024-002', 9999, 'paid', monthsAgo(1), monthsAgo(1), daysAgo(25)),
  // tenant_002 — Growth ₹5,999
  makeInvoice('inv_003', 'tenant_002', 'INV-2024-003', 5999, 'paid', monthsAgo(2), monthsAgo(2), daysAgo(52)),
  makeInvoice('inv_004', 'tenant_002', 'INV-2024-004', 5999, 'paid', monthsAgo(1), monthsAgo(1), daysAgo(22)),
  // tenant_003 — Enterprise ₹19,999
  makeInvoice('inv_005', 'tenant_003', 'INV-2024-005', 19999, 'paid', monthsAgo(2), monthsAgo(2), daysAgo(58)),
  makeInvoice('inv_006', 'tenant_003', 'INV-2024-006', 19999, 'paid', monthsAgo(1), monthsAgo(1), daysAgo(28)),
  // tenant_004 — Starter ₹2,999
  makeInvoice('inv_007', 'tenant_004', 'INV-2024-007', 2999, 'paid', monthsAgo(2), monthsAgo(2), daysAgo(50)),
  makeInvoice('inv_008', 'tenant_004', 'INV-2024-008', 2999, 'pending', monthsAgo(1), daysAgo(2)),
  // tenant_005 — Growth ₹5,999
  makeInvoice('inv_009', 'tenant_005', 'INV-2024-009', 5999, 'paid', monthsAgo(2), monthsAgo(2), daysAgo(53)),
  makeInvoice('inv_010', 'tenant_005', 'INV-2024-010', 5999, 'paid', monthsAgo(1), monthsAgo(1), daysAgo(23)),
  // tenant_006 — Pro ₹9,999
  makeInvoice('inv_011', 'tenant_006', 'INV-2024-011', 9999, 'paid', monthsAgo(2), monthsAgo(2), daysAgo(54)),
  makeInvoice('inv_012', 'tenant_006', 'INV-2024-012', 9999, 'paid', monthsAgo(1), monthsAgo(1), daysAgo(24)),
  // tenant_015 — Enterprise ₹19,999
  makeInvoice('inv_013', 'tenant_015', 'INV-2024-013', 19999, 'paid', monthsAgo(2), monthsAgo(2), daysAgo(56)),
  makeInvoice('inv_014', 'tenant_015', 'INV-2024-014', 19999, 'paid', monthsAgo(1), monthsAgo(1), daysAgo(26)),
  // tenant_007 — Growth trial (no invoices yet — pending)
  makeInvoice('inv_015', 'tenant_007', 'INV-2024-015', 5999, 'pending', daysAgo(5), daysAgo(-25)),
  // tenant_008 — Starter trial
  makeInvoice('inv_016', 'tenant_008', 'INV-2024-016', 2999, 'pending', daysAgo(8), daysAgo(-22)),
  // tenant_009 — Pro trial
  makeInvoice('inv_017', 'tenant_009', 'INV-2024-017', 9999, 'pending', daysAgo(3), daysAgo(-27)),
  // tenant_010 — Suspended, overdue
  makeInvoice('inv_018', 'tenant_010', 'INV-2024-018', 9999, 'paid', monthsAgo(3), monthsAgo(3), daysAgo(85)),
  makeInvoice('inv_019', 'tenant_010', 'INV-2024-019', 9999, 'overdue', monthsAgo(2), monthsAgo(2)),
  makeInvoice('inv_020', 'tenant_010', 'INV-2024-020', 9999, 'overdue', monthsAgo(1), monthsAgo(1)),
  // tenant_011 — Suspended, overdue
  makeInvoice('inv_021', 'tenant_011', 'INV-2024-021', 5999, 'paid', monthsAgo(3), monthsAgo(3), daysAgo(82)),
  makeInvoice('inv_022', 'tenant_011', 'INV-2024-022', 5999, 'overdue', monthsAgo(1), monthsAgo(1)),
  // tenant_012 — Churned, void
  makeInvoice('inv_023', 'tenant_012', 'INV-2024-023', 2999, 'paid', monthsAgo(4), monthsAgo(4), daysAgo(115)),
  makeInvoice('inv_024', 'tenant_012', 'INV-2024-024', 2999, 'void', monthsAgo(3), monthsAgo(3)),
  // tenant_013 — Churned, void
  makeInvoice('inv_025', 'tenant_013', 'INV-2024-025', 5999, 'paid', monthsAgo(3), monthsAgo(3), daysAgo(90)),
  makeInvoice('inv_026', 'tenant_013', 'INV-2024-026', 5999, 'void', monthsAgo(2), monthsAgo(2)),
  // tenant_014 — Pending setup
  makeInvoice('inv_027', 'tenant_014', 'INV-2024-027', 9999, 'pending', daysAgo(1), daysAgo(-29)),
  // Additional invoices for variety
  makeInvoice('inv_028', 'tenant_001', 'INV-2024-028', 9999, 'pending', daysAgo(5), daysAgo(-25)),
  makeInvoice('inv_029', 'tenant_002', 'INV-2024-029', 5999, 'pending', daysAgo(4), daysAgo(-26)),
  makeInvoice('inv_030', 'tenant_003', 'INV-2024-030', 19999, 'pending', daysAgo(3), daysAgo(-27)),
]

// ─── Support Tickets (8) ─────────────────────────────────────────────────────

export const mockTickets: SupportTicket[] = [
  {
    id: 'ticket_001',
    tenantId: 'tenant_004',
    tenantName: 'AutoGleam',
    subject: 'SMS reminders not sending after 6 PM',
    description: 'We have set up SMS reminders for appointments after 6 PM, but customers are not receiving them. Other time slots work fine.',
    status: 'open',
    priority: 'high',
    assignedTo: 'admin_003',
    assignedToName: 'Arjun Mehta',
    messages: [
      { id: 'msg_001', authorId: 'tenant_004', authorName: 'Suresh Kumar', authorType: 'tenant', content: 'SMS reminders not sending after 6 PM', createdAt: iso(daysAgo(3)) },
      { id: 'msg_002', authorId: 'admin_003', authorName: 'Arjun Mehta', authorType: 'admin', content: 'Hi Suresh, we are investigating this. Can you share the exact time when the issue occurs?', createdAt: iso(daysAgo(3)) },
    ],
    createdAt: iso(daysAgo(3)),
    updatedAt: iso(daysAgo(3)),
  },
  {
    id: 'ticket_002',
    tenantId: 'tenant_010',
    tenantName: 'RainDrop Car Spa',
    subject: 'Unable to process payment — account suspended',
    description: 'Our account has been suspended due to payment issues. We want to clear the outstanding balance and resume operations.',
    status: 'in_progress',
    priority: 'critical',
    assignedTo: 'admin_002',
    assignedToName: 'Priya Patel',
    messages: [
      { id: 'msg_003', authorId: 'tenant_010', authorName: 'Kiran Gowda', authorType: 'tenant', content: 'Please help us get our account back. We have the payment ready.', createdAt: iso(daysAgo(5)) },
      { id: 'msg_004', authorId: 'admin_002', authorName: 'Priya Patel', authorType: 'admin', content: 'Hi Kiran, I am escalating this to our finance team. They will reach out within 24 hours.', createdAt: iso(daysAgo(5)) },
      { id: 'msg_005', authorId: 'admin_004', authorName: 'Deepa Reddy', authorType: 'admin', content: 'Kiran, please make the payment via the link shared on your email. Once confirmed, we will reactivate immediately.', createdAt: iso(daysAgo(4)) },
    ],
    createdAt: iso(daysAgo(5)),
    updatedAt: iso(daysAgo(4)),
  },
  {
    id: 'ticket_003',
    tenantId: 'tenant_007',
    tenantName: 'CrystalClear Auto',
    subject: 'How to set up loyalty program?',
    description: 'We are on the Growth plan and want to activate the loyalty program. Could you guide us through the setup?',
    status: 'resolved',
    priority: 'low',
    assignedTo: 'admin_003',
    assignedToName: 'Arjun Mehta',
    messages: [
      { id: 'msg_006', authorId: 'tenant_007', authorName: 'Deepak Pillai', authorType: 'tenant', content: 'How do I set up the loyalty program?', createdAt: iso(daysAgo(6)) },
      { id: 'msg_007', authorId: 'admin_003', authorName: 'Arjun Mehta', authorType: 'admin', content: 'Hi Deepak! Go to Settings → Loyalty Program and enable it. You can then configure points per wash, redemption rules, etc.', createdAt: iso(daysAgo(6)) },
      { id: 'msg_008', authorId: 'tenant_007', authorName: 'Deepak Pillai', authorType: 'tenant', content: 'Got it, works perfectly! Thank you.', createdAt: iso(daysAgo(5)) },
    ],
    createdAt: iso(daysAgo(6)),
    updatedAt: iso(daysAgo(5)),
    resolvedAt: iso(daysAgo(5)),
  },
  {
    id: 'ticket_004',
    tenantId: 'tenant_001',
    tenantName: 'Sparkle Car Wash',
    subject: 'Feature request: Bulk SMS to all customers',
    description: 'We would like to send promotional SMS messages to all our registered customers at once. Is this possible?',
    status: 'open',
    priority: 'medium',
    messages: [
      { id: 'msg_009', authorId: 'tenant_001', authorName: 'Vikram Nair', authorType: 'tenant', content: 'Can we send bulk SMS to all our customers?', createdAt: iso(daysAgo(2)) },
    ],
    createdAt: iso(daysAgo(2)),
    updatedAt: iso(daysAgo(2)),
  },
  {
    id: 'ticket_005',
    tenantId: 'tenant_009',
    tenantName: 'EliteShine',
    subject: 'Online booking not visible on website',
    description: 'We have enabled online booking in settings but the booking widget does not appear on our website. We have triple-checked the embed code.',
    status: 'in_progress',
    priority: 'high',
    assignedTo: 'admin_003',
    assignedToName: 'Arjun Mehta',
    messages: [
      { id: 'msg_010', authorId: 'tenant_009', authorName: 'Preethi Arora', authorType: 'tenant', content: 'Booking widget not showing on our website despite correct embed code.', createdAt: iso(daysAgo(1)) },
      { id: 'msg_011', authorId: 'admin_003', authorName: 'Arjun Mehta', authorType: 'admin', content: 'Hi Preethi, could you share the URL where you have embedded it? I will check directly.', createdAt: iso(daysAgo(1)) },
    ],
    createdAt: iso(daysAgo(1)),
    updatedAt: iso(daysAgo(1)),
  },
  {
    id: 'ticket_006',
    tenantId: 'tenant_002',
    tenantName: 'Quick Shine Auto',
    subject: 'Upgrade to Pro — questions about migration',
    description: 'We are considering upgrading from Growth to Pro. Will our existing data (bookings, customers, reports) be preserved?',
    status: 'resolved',
    priority: 'medium',
    assignedTo: 'admin_002',
    assignedToName: 'Priya Patel',
    messages: [
      { id: 'msg_012', authorId: 'tenant_002', authorName: 'Rohan Shah', authorType: 'tenant', content: 'Planning to upgrade. Will data be safe?', createdAt: iso(daysAgo(8)) },
      { id: 'msg_013', authorId: 'admin_002', authorName: 'Priya Patel', authorType: 'admin', content: 'Absolutely Rohan! All your data, bookings, customers and history are fully preserved. The upgrade only adds new features.', createdAt: iso(daysAgo(8)) },
      { id: 'msg_014', authorId: 'tenant_002', authorName: 'Rohan Shah', authorType: 'tenant', content: 'Fantastic! Will proceed with the upgrade. Thanks.', createdAt: iso(daysAgo(7)) },
    ],
    createdAt: iso(daysAgo(8)),
    updatedAt: iso(daysAgo(7)),
    resolvedAt: iso(daysAgo(7)),
  },
  {
    id: 'ticket_007',
    tenantId: 'tenant_011',
    tenantName: 'GlossyWheels',
    subject: 'Request to temporarily pause subscription',
    description: 'We are undergoing premises renovation for 3–4 weeks and need to pause our subscription. Is this possible without cancellation?',
    status: 'closed',
    priority: 'medium',
    assignedTo: 'admin_001',
    assignedToName: 'Rahul Sharma',
    messages: [
      { id: 'msg_015', authorId: 'tenant_011', authorName: 'Meera Iyer', authorType: 'tenant', content: 'Need to pause for renovation. Please help.', createdAt: iso(daysAgo(25)) },
      { id: 'msg_016', authorId: 'admin_001', authorName: 'Rahul Sharma', authorType: 'admin', content: 'Hi Meera, we have applied a temporary suspension as requested. Your data is safe and you can reactivate anytime.', createdAt: iso(daysAgo(24)) },
    ],
    createdAt: iso(daysAgo(25)),
    updatedAt: iso(daysAgo(24)),
    resolvedAt: iso(daysAgo(24)),
  },
  {
    id: 'ticket_008',
    tenantId: 'tenant_006',
    tenantName: 'Turbo Wash',
    subject: 'API rate limit too low for our integration',
    description: 'We are integrating with our ERP system and hitting the API rate limit (100 req/hour) very quickly. We need it increased for our Pro plan.',
    status: 'open',
    priority: 'high',
    messages: [
      { id: 'msg_017', authorId: 'tenant_006', authorName: 'Amol Desai', authorType: 'tenant', content: 'API rate limit is too restrictive for ERP integration.', createdAt: iso(daysAgo(1)) },
    ],
    createdAt: iso(daysAgo(1)),
    updatedAt: iso(daysAgo(1)),
  },
]

// ─── Announcements (3) ───────────────────────────────────────────────────────

export const mockAnnouncements: Announcement[] = [
  {
    id: 'ann_001',
    title: 'Scheduled Maintenance — June 20, 2026 (2–4 AM IST)',
    body: 'We will be performing scheduled maintenance on June 20th from 2:00 AM to 4:00 AM IST. During this window, the platform will be unavailable. We apologise for any inconvenience.',
    targetAudience: 'all',
    status: 'sent',
    createdBy: 'admin_001',
    createdByName: 'Rahul Sharma',
    createdAt: iso(daysAgo(7)),
    sentAt: iso(daysAgo(7)),
  },
  {
    id: 'ann_002',
    title: 'New Features in Pro & Enterprise Plans — July 2026',
    body: 'We are excited to announce WhatsApp Business API integration, advanced cohort analytics, and multi-bay scheduling for all Pro and Enterprise plan subscribers. These features will be available from July 1st, 2026.',
    targetAudience: 'active',
    status: 'scheduled',
    createdBy: 'admin_002',
    createdByName: 'Priya Patel',
    createdAt: iso(daysAgo(2)),
    scheduledAt: iso(subDays(new Date(), -5)),
  },
  {
    id: 'ann_003',
    title: 'Price Revision Notice — August 2026',
    body: 'Effective August 1st, 2026, subscription prices will be revised to reflect increased infrastructure and support costs. Current subscribers will receive a 60-day advance notice with locked pricing for 6 months.',
    targetAudience: 'all',
    status: 'draft',
    createdBy: 'admin_001',
    createdByName: 'Rahul Sharma',
    createdAt: iso(daysAgo(1)),
  },
]

// ─── Activity Logs (120) ─────────────────────────────────────────────────────

const activityActions = [
  { action: 'tenant.created', targetType: 'tenant' as const },
  { action: 'tenant.config_updated', targetType: 'tenant' as const },
  { action: 'tenant.suspended', targetType: 'tenant' as const },
  { action: 'tenant.reactivated', targetType: 'tenant' as const },
  { action: 'billing.invoice_paid', targetType: 'invoice' as const },
  { action: 'billing.plan_changed', targetType: 'tenant' as const },
  { action: 'support.ticket_created', targetType: 'ticket' as const },
  { action: 'support.ticket_resolved', targetType: 'ticket' as const },
  { action: 'announcement.sent', targetType: 'announcement' as const },
  { action: 'admin.login', targetType: 'admin' as const },
  { action: 'tenant.branding_updated', targetType: 'tenant' as const },
  { action: 'billing.invoice_voided', targetType: 'invoice' as const },
]

const tenantRefs = mockTenants.map((t) => ({ id: t.id, name: t.name }))
const adminRefs = mockAdminUsers.map((a) => ({ id: a.id, name: a.name }))

function generateActivityLogs(): ActivityLog[] {
  const logs: ActivityLog[] = []
  for (let i = 0; i < 120; i++) {
    const actionEntry = activityActions[i % activityActions.length]
    const adminRef = adminRefs[i % adminRefs.length]
    const tenantRef = tenantRefs[i % tenantRefs.length]
    const daysBack = Math.floor(i * 0.75)

    logs.push({
      id: `log_${String(i + 1).padStart(3, '0')}`,
      action: actionEntry.action,
      performedBy: adminRef.id,
      performedByName: adminRef.name,
      targetType: actionEntry.targetType,
      targetId: actionEntry.targetType === 'tenant' ? tenantRef.id : `${actionEntry.targetType}_${String((i % 8) + 1).padStart(3, '0')}`,
      targetName: actionEntry.targetType === 'tenant' ? tenantRef.name : undefined,
      metadata: actionEntry.action === 'billing.plan_changed'
        ? { from: 'plan_starter', to: 'plan_growth' }
        : actionEntry.action === 'tenant.suspended'
          ? { reason: 'Payment overdue' }
          : undefined,
      performedAt: iso(daysAgo(daysBack)),
    })
  }
  return logs.sort((a, b) => b.performedAt.localeCompare(a.performedAt))
}

export const mockActivityLogs: ActivityLog[] = generateActivityLogs()

// ─── Seed function ────────────────────────────────────────────────────────────

export function seedMockData(dispatch: Dispatch) {
  dispatch(setTenants(mockTenants))
  dispatch(setPlans(mockPlans))
  dispatch(setInvoices(mockInvoices))
  dispatch(setLogs(mockActivityLogs))
  dispatch(setTickets(mockTickets))
  dispatch(setAnnouncements(mockAnnouncements))
  dispatch(setAdminUsers(mockAdminUsers))
}
