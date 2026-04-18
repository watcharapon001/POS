import { getBranches } from '@/modules/branches/application/branchActions'
import { Store } from 'lucide-react'
import BranchesTable from './BranchesTable'
import AddBranchForm from './AddBranchForm'

export default async function BranchesPage() {
  const branches = await getBranches()

  return (
    <div className="p-8 max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-8 flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center text-teal-600">
            <Store size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Branch Management</h1>
            <p className="text-slate-500 mt-1">Manage POS locations and addresses</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <AddBranchForm />
        </div>
        <div className="lg:col-span-2">
          <BranchesTable branches={branches} />
        </div>
      </div>
    </div>
  )
}
