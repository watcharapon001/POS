import { getAllShifts } from '@/modules/shifts/application/shiftActions'
import { Clock } from 'lucide-react'
import ShiftsTable from './ShiftsTable'

export default async function ShiftsPage() {
  const shifts = await getAllShifts()

  return (
    <div className="p-8 max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-8 flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
            <Clock size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Shift Management</h1>
            <p className="text-slate-500 mt-1">Review performance and cash reconciliations across all locations</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1">
        <ShiftsTable shifts={shifts} />
      </div>
    </div>
  )
}
