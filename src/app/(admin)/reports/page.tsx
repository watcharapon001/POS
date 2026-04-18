import { getDashboardMetrics, getShiftHistory, getRecentOrders } from '@/modules/reports/application/reportActions'
import { getBranches } from '@/modules/branches/application/branchActions'
import { TrendingUp, DollarSign, ShoppingBag, CreditCard, Award, Clock, Banknote, Tag, Receipt, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import ReportBranchFilter from './ReportBranchFilter'

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ branch?: string }> }) {
  const params = await searchParams
  const branchId = params.branch || undefined

  const [metrics, shifts, recentOrders, branches] = await Promise.all([
    getDashboardMetrics(branchId),
    getShiftHistory(branchId),
    getRecentOrders(branchId, 10),
    getBranches()
  ])

  const selectedBranch = branches.find((b: any) => b.id === branchId)

  return (
    <div className="p-8 max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* Header */}
      <div className="mb-8 flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-pink-50 rounded-xl flex items-center justify-center text-pink-500">
            <TrendingUp size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Sales Reports</h1>
            <p className="text-slate-500 mt-1">
              {selectedBranch ? `Showing data for ${selectedBranch.name}` : 'All branches overview'}
            </p>
          </div>
        </div>
        <div className="w-64">
          <ReportBranchFilter branches={branches} selectedBranchId={branchId || null} />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-5 relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500 group-hover:scale-y-110 transition-transform origin-bottom"></div>
          <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl">
            <DollarSign size={28} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 mb-1">Total Revenue</p>
            <h3 className="text-3xl font-black text-slate-800">${metrics.revenue.toFixed(2)}</h3>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-5 relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-purple-500 group-hover:scale-y-110 transition-transform origin-bottom"></div>
          <div className="p-4 bg-purple-50 text-purple-600 rounded-2xl">
            <ShoppingBag size={28} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 mb-1">Total Orders</p>
            <h3 className="text-3xl font-black text-slate-800">{metrics.orderCount}</h3>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-5 relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500 group-hover:scale-y-110 transition-transform origin-bottom"></div>
          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
            <CreditCard size={28} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 mb-1">Avg. Order Value</p>
            <h3 className="text-3xl font-black text-slate-800">${metrics.aov.toFixed(2)}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-5 relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-orange-500 group-hover:scale-y-110 transition-transform origin-bottom"></div>
          <div className="p-4 bg-orange-50 text-orange-600 rounded-2xl">
            <Tag size={28} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 mb-1">Discounts Given</p>
            <h3 className="text-3xl font-black text-slate-800">${metrics.discountTotal.toFixed(2)}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
        {/* Payment Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
            <div className="p-2 bg-indigo-100 rounded-xl">
              <Banknote className="text-indigo-600" size={20} />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Payment Methods</h2>
          </div>
          <div className="p-6">
            {metrics.paymentBreakdown.length === 0 ? (
              <div className="text-center text-sm text-slate-400 py-8">No payment data yet</div>
            ) : (
              <div className="space-y-4">
                {metrics.paymentBreakdown.map((p: any) => {
                  const percent = metrics.revenue > 0 ? (p.amount / metrics.revenue) * 100 : 0
                  const icons: Record<string, string> = { cash: '💵', qr: '📱', card: '💳' }
                  return (
                    <div key={p.method} className="flex items-center gap-4">
                      <span className="text-2xl w-10 text-center">{icons[p.method] || '💰'}</span>
                      <div className="flex-1">
                        <div className="flex justify-between mb-1.5">
                          <span className="text-sm font-bold text-slate-700 capitalize">{p.method}</span>
                          <span className="text-sm font-bold text-slate-800">${p.amount.toFixed(2)} <span className="text-slate-400 font-medium">({p.count} orders)</span></span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all" style={{ width: `${percent}%` }} />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
            <div className="p-2 bg-amber-100 rounded-xl">
              <Award className="text-amber-600" size={20} />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Top Selling Products</h2>
          </div>
          <div className="p-4">
            {metrics.topProducts.length === 0 ? (
              <div className="text-center text-sm text-slate-400 py-8">No sales data yet</div>
            ) : (
              <div className="space-y-2">
                {metrics.topProducts.map((prod: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-4 px-3 py-3 rounded-xl hover:bg-slate-50 transition-colors">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black shadow-sm flex-shrink-0 ${
                      idx === 0 ? 'bg-amber-100 text-amber-700 ring-2 ring-amber-200' 
                      : idx === 1 ? 'bg-slate-200 text-slate-700 ring-2 ring-slate-300' 
                      : idx === 2 ? 'bg-orange-100 text-orange-800 ring-2 ring-orange-200' 
                      : 'bg-slate-50 text-slate-500 border border-slate-200'
                    }`}>
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-slate-800 truncate">{prod.name}</div>
                      <div className="text-xs text-slate-400">{prod.qty} sold</div>
                    </div>
                    <div className="text-sm font-black text-indigo-600">${prod.rev.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Shift History */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden mb-8">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
          <div className="p-2 bg-teal-100 rounded-xl">
            <Clock className="text-teal-600" size={20} />
          </div>
          <h2 className="text-xl font-bold text-slate-800">Shift History</h2>
          <span className="ml-auto text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">{shifts.length} shifts</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-white text-slate-500 uppercase text-xs font-semibold border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">Branch</th>
                <th className="px-6 py-4">Start</th>
                <th className="px-6 py-4">End</th>
                <th className="px-6 py-4 text-right">Opening Cash</th>
                <th className="px-6 py-4 text-right">Closing Cash</th>
                <th className="px-6 py-4 text-right">Difference</th>
                <th className="px-6 py-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shifts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    No shift data available yet
                  </td>
                </tr>
              ) : (
                shifts.map((shift: any) => {
                  const diff = shift.closing_cash != null ? Number(shift.closing_cash) - Number(shift.opening_cash) : null
                  return (
                    <tr key={shift.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-800">{shift.branches?.name || '—'}</td>
                      <td className="px-6 py-4 text-slate-600">{new Date(shift.start_time).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' })}</td>
                      <td className="px-6 py-4 text-slate-600">{shift.end_time ? new Date(shift.end_time).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' }) : '—'}</td>
                      <td className="px-6 py-4 text-right font-bold text-slate-800">${Number(shift.opening_cash).toFixed(2)}</td>
                      <td className="px-6 py-4 text-right font-bold text-slate-800">{shift.closing_cash != null ? `$${Number(shift.closing_cash).toFixed(2)}` : '—'}</td>
                      <td className="px-6 py-4 text-right">
                        {diff != null ? (
                          <span className={`inline-flex items-center gap-1 text-sm font-bold ${diff >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                            {diff >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                            ${Math.abs(diff).toFixed(2)}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${shift.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                          {shift.status === 'open' ? '🟢 Open' : 'Closed'}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
          <div className="p-2 bg-violet-100 rounded-xl">
            <Receipt className="text-violet-600" size={20} />
          </div>
          <h2 className="text-xl font-bold text-slate-800">Recent Orders</h2>
          <span className="ml-auto text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">Last {recentOrders.length}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-white text-slate-500 uppercase text-xs font-semibold border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Branch</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4 text-center">Payment</th>
                <th className="px-6 py-4 text-right">Discount</th>
                <th className="px-6 py-4 text-right">Total</th>
                <th className="px-6 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    No orders yet. Start selling!
                  </td>
                </tr>
              ) : (
                recentOrders.map((order: any) => {
                  const payIcons: Record<string, string> = { cash: '💵', qr: '📱', card: '💳' }
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs text-slate-500">{order.id.slice(0, 8)}...</td>
                      <td className="px-6 py-4 font-bold text-slate-800">{order.branches?.name || '—'}</td>
                      <td className="px-6 py-4">{order.customers?.name || <span className="text-slate-400">Walk-in</span>}</td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center gap-1 text-sm capitalize">
                          {payIcons[order.payment_method] || '💰'} {order.payment_method}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-medium text-orange-500">
                        {Number(order.discount_amount) > 0 ? `-$${Number(order.discount_amount).toFixed(2)}` : '—'}
                      </td>
                      <td className="px-6 py-4 text-right font-black text-indigo-600">${Number(order.total_amount).toFixed(2)}</td>
                      <td className="px-6 py-4 text-slate-500 text-xs">{new Date(order.created_at).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' })}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
