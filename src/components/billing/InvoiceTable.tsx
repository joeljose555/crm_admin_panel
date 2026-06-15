import { format, parseISO } from 'date-fns'
import type { Invoice } from '@/types/admin'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { collectPayment } from '@/store/thunks/billingThunks'
import { useAppSelector as useSel } from '@/store/hooks'

interface Props {
  invoices: Invoice[]
  showTenant?: boolean
}

function StatusBadge({ status }: { status: Invoice['status'] }) {
  const map: Record<Invoice['status'], string> = {
    paid: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    pending: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
    overdue: 'bg-red-50 text-red-700 ring-1 ring-red-200',
    void: 'bg-slate-100 text-slate-500',
  }
  return (
    <span className={`text-2xs font-semibold px-2 py-0.5 rounded-full capitalize ${map[status]}`}>
      {status}
    </span>
  )
}

export default function InvoiceTable({ invoices, showTenant = true }: Props) {
  const dispatch = useAppDispatch()
  const currentAdminId = useAppSelector((s) => s.adminUsers.currentAdminId)
  const currentAdmin = useAppSelector((s) =>
    s.adminUsers.adminUsers.find((a) => a.id === currentAdminId)
  )
  const allTenants = useAppSelector((s) => s.tenants.tenants)

  function getTenantName(tenantId: string) {
    return allTenants.find((t) => t.id === tenantId)?.name ?? tenantId
  }

  async function handleMarkPaid(inv: Invoice) {
    if (!currentAdmin) return
    await dispatch(
      collectPayment({
        invoiceId: inv.id,
        tenantId: inv.tenantId,
        tenantName: getTenantName(inv.tenantId),
        adminId: currentAdmin.id,
        adminName: currentAdmin.name,
      })
    )
  }

  if (invoices.length === 0) {
    return <div className="card p-10 text-center text-slate-400 text-sm">No invoices found.</div>
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="table-header">Invoice #</th>
              {showTenant && <th className="table-header">Tenant</th>}
              <th className="table-header">Amount</th>
              <th className="table-header">Status</th>
              <th className="table-header">Issued</th>
              <th className="table-header">Due</th>
              <th className="table-header">Paid</th>
              <th className="table-header w-24">Action</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv) => (
              <tr key={inv.id} className="table-row">
                <td className="table-cell font-mono text-xs text-slate-500">{inv.invoiceNumber}</td>
                {showTenant && (
                  <td className="table-cell">
                    <span className="font-medium text-slate-800">{getTenantName(inv.tenantId)}</span>
                  </td>
                )}
                <td className="table-cell font-semibold text-slate-900">
                  ₹{inv.amount.toLocaleString('en-IN')}
                </td>
                <td className="table-cell"><StatusBadge status={inv.status} /></td>
                <td className="table-cell text-slate-400 text-xs">
                  {format(parseISO(inv.issuedAt), 'dd MMM yyyy')}
                </td>
                <td className="table-cell text-slate-400 text-xs">
                  {format(parseISO(inv.dueAt), 'dd MMM yyyy')}
                </td>
                <td className="table-cell text-slate-400 text-xs">
                  {inv.paidAt ? format(parseISO(inv.paidAt), 'dd MMM yyyy') : '—'}
                </td>
                <td className="table-cell">
                  {(inv.status === 'pending' || inv.status === 'overdue') && (
                    <button
                      onClick={() => handleMarkPaid(inv)}
                      className="text-2xs px-2.5 py-1 bg-slate-900 text-white rounded font-medium hover:bg-slate-800 transition-colors"
                    >
                      Mark Paid
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
