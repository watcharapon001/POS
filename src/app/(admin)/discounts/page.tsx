import { getDiscounts } from '@/modules/discounts/application/discountActions'
import { Tag } from 'lucide-react'
import DiscountsTable from './DiscountsTable'
import AddDiscountForm from './AddDiscountForm'

export default async function DiscountsPage() {
  const discounts = await getDiscounts()

  return (
    <div className="p-8 max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-8 flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
            <Tag size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Discount Rules</h1>
            <p className="text-slate-500 mt-1">Create and manage coupons and promotional discounts</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <AddDiscountForm />
        </div>
        <div className="lg:col-span-2">
          <DiscountsTable discounts={discounts} />
        </div>
      </div>
    </div>
  )
}
