import { getCustomers } from '@/modules/customers/application/customerActions'
import { Users } from 'lucide-react'
import CustomersTable from './CustomersTable'
import AddCustomerForm from './AddCustomerForm'

export default async function CustomersPage() {
  const customers = await getCustomers()

  return (
    <div className="p-8 max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-8 flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-pink-50 rounded-xl flex items-center justify-center text-pink-600">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Customers & Loyalty</h1>
            <p className="text-slate-500 mt-1">Manage members, contact info, and reward points</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <AddCustomerForm />
        </div>
        <div className="lg:col-span-2">
          <CustomersTable customers={customers} />
        </div>
      </div>
    </div>
  )
}
