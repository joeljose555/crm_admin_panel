import { clsx } from 'clsx'
import type { TenantStatus } from '@/types/admin'

interface Props {
  status: TenantStatus
  size?: 'sm' | 'md'
}

const config: Record<TenantStatus, { label: string; classes: string; dot: string }> = {
  active: {
    label: 'Active',
    classes: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    dot: 'bg-emerald-500',
  },
  trial: {
    label: 'Trial',
    classes: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
    dot: 'bg-blue-500',
  },
  suspended: {
    label: 'Suspended',
    classes: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    dot: 'bg-amber-500',
  },
  churned: {
    label: 'Churned',
    classes: 'bg-red-50 text-red-700 ring-1 ring-red-200',
    dot: 'bg-red-500',
  },
  pending_setup: {
    label: 'Pending Setup',
    classes: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
    dot: 'bg-slate-400',
  },
}

export default function TenantStatusBadge({ status, size = 'md' }: Props) {
  const { label, classes, dot } = config[status]
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full font-medium',
        classes,
        size === 'sm' ? 'px-2 py-0.5 text-2xs' : 'px-2.5 py-1 text-xs'
      )}
    >
      <span className={clsx('rounded-full flex-shrink-0', dot, size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2')} />
      {label}
    </span>
  )
}
