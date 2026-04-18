'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, Phone, Star, Users } from 'lucide-react'
import { deleteCustomer } from '@/modules/customers/application/customerActions'
import { useErrorStore } from '@/store/useErrorStore'

export default function CustomersTable({ customers }: { customers: any[] }) {
  const router = useRouter()
  const showError = useErrorStore(s => s.showError)
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove ${name} from members?`)) return
    
    setLoadingId(id)
    try {
      await deleteCustomer(id)
      router.refresh()
    } catch (e: any) {
      showError(e.message || 'Failed to delete customer', 'Delete Error')
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden h-fit">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-pink-100 rounded-xl">
            <Users className="text-pink-600" size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">Member List</h2>
            <p className="text-sm font-medium text-slate-500">Manage loyalty members and points</p>
          </div>
        </div>
        <span className="text-sm font-bold text-pink-600 bg-pink-50 px-3 py-1 rounded-lg">
          {customers.length} Members
        </span>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-white text-slate-500 uppercase text-xs font-bold border-b border-slate-100">
            <tr>
              <th className="px-6 py-4">Customer Name</th>
              <th className="px-6 py-4">Phone</th>
              <th className="px-6 py-4 text-center">Reward Points</th>
              <th className="px-6 py-4">Joined Date</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {customers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <Users size={40} className="text-slate-300" />
                    <p>No customers found. Add your first member.</p>
                  </div>
                </td>
              </tr>
            ) : (
              customers.map((c: any) => (
                <tr key={c.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-6 py-4 font-bold text-slate-800 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                      {c.name.charAt(0).toUpperCase()}
                    </div>
                    {c.name}
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-600">
                    <div className="flex items-center gap-2">
                      <Phone size={14} className="text-slate-400" />
                      {c.phone}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-600 font-black text-xs">
                      <Star size={12} className="fill-amber-500" />
                      {c.points} pts
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-500 text-xs">
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDelete(c.id, c.name)}
                      disabled={loadingId === c.id}
                      title="Delete Customer"
                      className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      {loadingId === c.id ? (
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
