import { getDashboardMetrics } from '@/modules/reports/application/reportActions'
import { TrendingUp, DollarSign, ShoppingBag, CreditCard, Award } from 'lucide-react'

export default async function ReportsPage() {
  const metrics = await getDashboardMetrics()

  return (
    <div className="p-8 max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-8 flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-pink-50 rounded-xl flex items-center justify-center text-pink-500">
            <TrendingUp size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Sales Reports</h1>
            <p className="text-slate-500 mt-1">Overview of your business performance</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
          <div className="p-2 bg-amber-100 rounded-xl">
            <Award className="text-amber-600" size={20} />
          </div>
          <h2 className="text-xl font-bold text-slate-800">Top Selling Products</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-white text-slate-500 uppercase text-xs font-semibold border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">Product Name</th>
                <th className="px-6 py-4 text-center">Items Sold</th>
                <th className="px-6 py-4 text-right">Revenue Generated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metrics.topProducts.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-slate-400">
                    No sales data available yet. Start selling!
                  </td>
                </tr>
              ) : (
                metrics.topProducts.map((prod, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-5 font-bold text-slate-800 flex items-center gap-4">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black shadow-sm ${idx === 0 ? 'bg-amber-100 text-amber-700 ring-2 ring-amber-200' : idx === 1 ? 'bg-slate-200 text-slate-700 ring-2 ring-slate-300' : idx === 2 ? 'bg-orange-100 text-orange-800 ring-2 ring-orange-200' : 'bg-slate-50 text-slate-500 border border-slate-200'}`}>
                        {idx + 1}
                      </span>
                      {prod.name}
                    </td>
                    <td className="px-6 py-5 text-center font-bold text-slate-600">{prod.qty}</td>
                    <td className="px-6 py-5 text-right font-black text-indigo-600">${prod.rev.toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
