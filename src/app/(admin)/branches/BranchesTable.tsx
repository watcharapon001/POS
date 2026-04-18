'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, MapPin, Store } from 'lucide-react'
import { deleteBranch } from '@/modules/branches/application/branchActions'
import { useErrorStore } from '@/store/useErrorStore'

export default function BranchesTable({ branches }: { branches: any[] }) {
  const router = useRouter()
  const showError = useErrorStore(s => s.showError)
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?\nAll products, orders, and shifts associated with it might be affected or prevented from deletion.`)) return
    
    setLoadingId(id)
    try {
      await deleteBranch(id)
      router.refresh()
    } catch (e: any) {
      showError(e.message || 'Failed to delete branch', 'Delete Error')
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden h-fit">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 rounded-xl">
            <Store className="text-indigo-600" size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">All Branches</h2>
            <p className="text-sm font-medium text-slate-500">Manage your POS locations</p>
          </div>
        </div>
        <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">
          {branches.length} Locations
        </span>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-white text-slate-500 uppercase text-xs font-bold border-b border-slate-100">
            <tr>
              <th className="px-6 py-4">Branch Name</th>
              <th className="px-6 py-4">Location</th>
              <th className="px-6 py-4">Created Date</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {branches.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <Store size={40} className="text-slate-300" />
                    <p>No branches found. Add your first location.</p>
                  </div>
                </td>
              </tr>
            ) : (
              branches.map((b: any) => (
                <tr key={b.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-6 py-4 font-bold text-slate-800 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                      <Store size={14} />
                    </div>
                    {b.name}
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-slate-400" />
                      <span className="truncate max-w-[200px]">{b.location || '—'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {new Date(b.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDelete(b.id, b.name)}
                      disabled={loadingId === b.id}
                      title="Delete Branch"
                      className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      {loadingId === b.id ? (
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
