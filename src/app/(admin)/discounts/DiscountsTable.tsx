'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, Tag, Power, Percent, DollarSign } from 'lucide-react'
import { deleteDiscount, toggleDiscountActive } from '@/modules/discounts/application/discountActions'
import { useErrorStore } from '@/store/useErrorStore'

export default function DiscountsTable({ discounts }: { discounts: any[] }) {
  const router = useRouter()
  const showError = useErrorStore(s => s.showError)
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete the rule "${name}"?`)) return
    
    setLoadingId(id)
    try {
      await deleteDiscount(id)
      router.refresh()
    } catch (e: any) {
      showError(e.message || 'Failed to delete discount', 'Delete Error')
    } finally {
      setLoadingId(null)
    }
  }

  const handleToggle = async (id: string, currentStatus: boolean) => {
    setLoadingId(id)
    try {
      await toggleDiscountActive(id, currentStatus)
      router.refresh()
    } catch (e: any) {
      showError(e.message || 'Failed to update discount status', 'Update Error')
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden h-fit">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-100 rounded-xl">
            <Tag className="text-orange-600" size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">Discount Rules</h2>
            <p className="text-sm font-medium text-slate-500">Manage promotional codes and auto-discounts</p>
          </div>
        </div>
        <span className="text-sm font-bold text-orange-600 bg-orange-50 px-3 py-1 rounded-lg">
          {discounts.length} Rules
        </span>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-white text-slate-500 uppercase text-xs font-bold border-b border-slate-100">
            <tr>
              <th className="px-6 py-4">Rule Name</th>
              <th className="px-6 py-4">Code</th>
              <th className="px-6 py-4 text-center">Value</th>
              <th className="px-6 py-4 text-center">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {discounts.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <Tag size={40} className="text-slate-300" />
                    <p>No discount rules found. Create one to run a promotion.</p>
                  </div>
                </td>
              </tr>
            ) : (
              discounts.map((d: any) => (
                <tr key={d.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-6 py-4 font-bold text-slate-800">
                    {d.name}
                  </td>
                  <td className="px-6 py-4">
                    {d.code ? (
                      <span className="font-mono text-xs font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded border border-slate-200 uppercase">
                        {d.code}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400 italic">Auto-applied</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex items-center gap-1 font-black ${d.type === 'percent' ? 'text-indigo-600' : 'text-emerald-600'}`}>
                      {d.type === 'percent' ? <Percent size={14} /> : <DollarSign size={14} />}
                      {Number(d.value).toFixed(d.type === 'percent' ? 0 : 2)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => handleToggle(d.id, d.active)}
                      disabled={loadingId === d.id}
                      className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                        d.active 
                          ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      <Power size={12} />
                      {d.active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDelete(d.id, d.name)}
                      disabled={loadingId === d.id}
                      title="Delete Rule"
                      className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      {loadingId === d.id ? (
                        <div className="w-4 h-4 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
