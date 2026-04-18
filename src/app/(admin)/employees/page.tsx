import { getEmployees } from '@/modules/employees/application/employeeActions'
import { Users } from 'lucide-react'
import EmployeesTable from './EmployeesTable'

export default async function EmployeesPage() {
  const employees = await getEmployees()

  return (
    <div className="p-8 max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-8 flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Employee Management</h1>
            <p className="text-slate-500 mt-1">Control access rights, assign Cashier or Admin roles to team members</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1">
        <EmployeesTable employees={employees} />
      </div>
    </div>
  )
}
