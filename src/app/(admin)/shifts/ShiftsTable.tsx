'use client'

import { Clock, DollarSign, Calculator, Lock, CalendarDays, MapPin, User, FileText } from 'lucide-react'

export default function ShiftsTable({ shifts }: { shifts: any[] }) {
  const getStatusColor = (status: string) => {
    switch(status) {
      case 'open': return 'bg-emerald-100 text-emerald-700 border-emerald-200'
      case 'closed': return 'bg-slate-100 text-slate-600 border-slate-200'
      default: return 'bg-slate-100 text-slate-600 border-slate-200'
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(amount)
  }

  const formatDuration = (start: string, end: string | null) => {
    if (!end) return 'Active'
    const diffMs = new Date(end).getTime() - new Date(start).getTime()
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60))
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
    return `${diffHrs}h ${diffMins}m`
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden h-fit">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-xl">
            <Clock className="text-blue-600" size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">Shift History</h2>
            <p className="text-sm font-medium text-slate-500">Review past shifts and cash reconciliations</p>
          </div>
        </div>
        <span className="text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">
          {shifts.length} Records
        </span>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-white text-slate-500 text-xs font-bold border-b border-slate-100 uppercase">
            <tr>
              <th className="px-6 py-4">Shift Details</th>
              <th className="px-6 py-4">Timing</th>
              <th className="px-6 py-4 text-right">Opening Cash</th>
              <th className="px-6 py-4 text-right">Expected/Actual</th>
              <th className="px-6 py-4 text-center">Variance</th>
              <th className="px-6 py-4 text-center">Status</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {shifts.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <FileText size={40} className="text-slate-300" />
                    <p>No shift records found.</p>
                  </div>
                </td>
              </tr>
            ) : (
              shifts.map((s: any) => {
                const isClosed = s.status === 'closed'
                const variance = isClosed ? Number(s.actual_closing_cash) - Number(s.closing_cash) : 0
                return (
                  <tr key={s.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2 font-bold text-slate-800">
                          <User size={14} className="text-slate-400" />
                          <span className="truncate max-w-[120px]">{s.users?.email || 'Unknown User'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <MapPin size={12} className="text-slate-400" />
                          <span className="truncate max-w-[120px]">{s.branches?.name || 'All Branches'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1.5 text-xs">
                        <div className="flex items-center gap-2 text-slate-700 font-medium">
                          <CalendarDays size={14} className="text-blue-400" />
                          {new Date(s.start_time).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' })}
                        </div>
                        {isClosed && (
                          <div className="flex items-center gap-2 text-slate-500">
                            <Lock size={14} className="text-slate-400" />
                            {new Date(s.end_time).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' })}
                            <span className="ml-1 text-[#a5b4fc] font-semibold">({formatDuration(s.start_time, s.end_time)})</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-slate-600">
                      {formatCurrency(s.opening_cash)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {isClosed ? (
                        <div className="flex flex-col items-end gap-1 text-xs">
                          <div className="text-slate-500">Exp: {formatCurrency(s.closing_cash)}</div>
                          <div className="font-bold text-slate-800">Act: {formatCurrency(s.actual_closing_cash)}</div>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-xs">In Progress</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {isClosed ? (
                        <span className={`inline-flex items-center gap-1 font-bold text-xs px-2 py-1 rounded-full ${
                          variance === 0 ? 'bg-slate-100 text-slate-500' :
                          variance > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                        }`}>
                          {variance > 0 ? '+' : ''}{formatCurrency(variance)}
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex px-2.5 py-1 text-[11px] font-black uppercase tracking-wider rounded border ${getStatusColor(s.status)}`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <button className="text-blue-500 hover:text-blue-600 text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors">
                         Details
                       </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
