'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateEmployeeRole, deleteEmployee } from '@/modules/employees/application/employeeActions'
import { useErrorStore } from '@/store/useErrorStore'
import { Trash2, UserCog, ShieldCheck, User, Users } from 'lucide-react'

export default function EmployeesTable({ employees }: { employees: any[] }) {
  const router = useRouter()
  const showError = useErrorStore(s => s.showError)
  const [processingId, setProcessingId] = useState<string | null>(null)

  const handleRoleToggle = async (id: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'cashier' : 'admin'
    setProcessingId(id)
    try {
      await updateEmployeeRole(id, newRole)
      router.refresh()
    } catch (e: any) {
      showError(e.message, 'Role Update Failed')
    } finally {
      setProcessingId(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to revoke POS access for this employee?')) return
    setProcessingId(id)
    try {
      await deleteEmployee(id)
      router.refresh()
    } catch (e: any) {
      showError(e.message, 'Delete Failed')
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden h-fit">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 rounded-xl">
            <Users className="text-indigo-600" size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">Team Members</h2>
            <p className="text-sm font-medium text-slate-500">Manage access and roles for your POS system</p>
          </div>
        </div>
        <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">
          {employees.length} Members
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-white text-slate-500 text-xs font-bold border-b border-slate-100 uppercase">
            <tr>
              <th className="px-6 py-4">Employee Email</th>
              <th className="px-6 py-4 text-center">System Role</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {employees.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <UserCog size={40} className="text-slate-300" />
                    <p>No employees found.</p>
                  </div>
                </td>
              </tr>
            ) : (
              employees.map(e => (
                <tr key={e.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                        <User size={16} />
                      </div>
                      <span className="font-bold text-slate-800">{e.email}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button 
                      onClick={() => handleRoleToggle(e.id, e.role)}
                      disabled={processingId === e.id}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm
                        ${processingId === e.id ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}
                        ${e.role === 'admin' 
                          ? 'bg-purple-100 text-purple-700 border border-purple-200' 
                          : 'bg-blue-50 text-blue-600 border border-blue-100'}`}
                      title="Click to toggle role"
                    >
                      {e.role === 'admin' ? <ShieldCheck size={14} /> : <User size={14} />}
                      {e.role.toUpperCase()}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => handleDelete(e.id)}
                        disabled={processingId === e.id}
                        className="p-2 text-slate-400 hover:text-red-500 transition-colors bg-white hover:bg-red-50 rounded-xl"
                        title="Revoke POS Access"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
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
