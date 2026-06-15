// ─── Status & Role Enums ────────────────────────────────────────────────────

export type TenantStatus = 'active' | 'trial' | 'suspended' | 'churned' | 'pending_setup'

export type AdminRole = 'super_admin' | 'admin' | 'support' | 'finance'

export type AdminPermission =
  | 'manage_tenants'
  | 'manage_billing'
  | 'manage_admins'
  | 'view_activity'
  | 'manage_support'
  | 'send_announcements'
  | 'view_reports'

// ─── Plan & Billing ──────────────────────────────────────────────────────────

export interface PlanLimits {
  maxStaff: number
  maxBays: number
  maxBookingsPerDay: number
  smsQuota: number
  storageGB: number
}

export interface SubscriptionPlan {
  id: string
  name: string
  price: number
  billingCycle: 'monthly' | 'annual'
  limits: PlanLimits
  features: string[]
  archived?: boolean
}

export interface Discount {
  type: 'percentage' | 'fixed'
  value: number
  reason?: string
  appliedAt: string
  expiresAt?: string
}

export interface Subscription {
  planId: string
  startedAt: string
  renewsAt: string
  trialEndsAt?: string
  discount?: Discount
  status: 'active' | 'trial' | 'canceled' | 'past_due'
}

export interface InvoiceItem {
  description: string
  quantity: number
  unitPrice: number
}

export interface Invoice {
  id: string
  invoiceNumber: string
  tenantId: string
  amount: number
  status: 'paid' | 'pending' | 'overdue' | 'void'
  dueAt: string
  paidAt?: string
  issuedAt: string
  items: InvoiceItem[]
}

// ─── Tenant ──────────────────────────────────────────────────────────────────

export interface TenantAddress {
  street: string
  city: string
  state: string
  pincode: string
  country: string
}

export interface TenantConfig {
  onlineBooking: boolean
  smsReminders: boolean
  loyaltyProgram: boolean
  multipleLocations: boolean
  advancedReporting: boolean
  apiAccess: boolean
  customBranding: boolean
  whatsappNotifications: boolean
}

export interface TenantBranding {
  primaryColor: string
  businessName: string
  logoUrl?: string
  tagline?: string
}

export interface TenantMetadata {
  createdAt: string
  lastActiveAt: string
  totalBookings: number
  totalRevenue: number
  bookingsThisMonth: number
  revenueThisMonth: number
  bookingsLastMonth: number
  staffLoginCount: number
  healthScore: number
  notes?: string
}

export interface CarWashTenant {
  id: string
  name: string
  slug: string
  ownerName: string
  ownerEmail: string
  ownerPhone: string
  address: TenantAddress
  status: TenantStatus
  plan: string
  subscription: Subscription
  config: TenantConfig
  branding: TenantBranding
  metadata: TenantMetadata
  crmUrl: string
  suspendReason?: string
  suspendedAt?: string
}

// ─── Admin Users ─────────────────────────────────────────────────────────────

export interface AdminUser {
  id: string
  email: string
  name: string
  role: AdminRole
  permissions: AdminPermission[]
  createdAt: string
  lastLoginAt?: string
  isActive: boolean
  avatarUrl?: string
}

// ─── Activity Log ─────────────────────────────────────────────────────────────

export type ActivityTargetType = 'tenant' | 'invoice' | 'admin' | 'plan' | 'ticket' | 'announcement'

export interface ActivityLog {
  id: string
  action: string
  performedBy: string
  performedByName: string
  targetType: ActivityTargetType
  targetId: string
  targetName?: string
  metadata?: Record<string, unknown>
  performedAt: string
}

// ─── Announcements ───────────────────────────────────────────────────────────

export type AnnouncementAudience = 'all' | 'active' | 'trial' | 'suspended'

export interface Announcement {
  id: string
  title: string
  body: string
  targetAudience: AnnouncementAudience
  status: 'draft' | 'scheduled' | 'sent'
  createdBy: string
  createdByName: string
  createdAt: string
  scheduledAt?: string
  sentAt?: string
}

// ─── Support Tickets ──────────────────────────────────────────────────────────

export interface TicketMessage {
  id: string
  authorId: string
  authorName: string
  authorType: 'admin' | 'tenant'
  content: string
  createdAt: string
}

export interface SupportTicket {
  id: string
  tenantId: string
  tenantName: string
  subject: string
  description: string
  status: 'open' | 'in_progress' | 'resolved' | 'closed'
  priority: 'low' | 'medium' | 'high' | 'critical'
  assignedTo?: string
  assignedToName?: string
  messages: TicketMessage[]
  createdAt: string
  updatedAt: string
  resolvedAt?: string
}

// ─── Utility Types ────────────────────────────────────────────────────────────

export interface NetworkStats {
  totalTenants: number
  activeTenants: number
  totalMRR: number
  networkWashesThisMonth: number
  networkRevenueThisMonth: number
  trialsExpiring: number
  openTickets: number
}

export interface HealthDistribution {
  healthy: number
  good: number
  attention: number
  atRisk: number
  critical: number
}
