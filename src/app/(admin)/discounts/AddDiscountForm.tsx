'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Tag, Percent, DollarSign } from 'lucide-react'
import { addDiscount } from '@/modules/discounts/application/discountActions'
import { useErrorStore } from '@/store/useErrorStore'
import CustomDropdown from '@/components/CustomDropdown'

export default function AddDiscountForm() {
  const router = useRouter()
  const showError = useErrorStore(s => s.showError)
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [type, setType] = useState('percent')

  const typeOptions = [
    { value: 'percent', label: 'Percentage (%)', icon: <Percent size={14} /> },
    { value: 'fixed', label: 'Fixed Amount ($)', icon: <DollarSign size={14} /> }
  ]

  const validate = (formData: FormData): boolean => {
    const newErrors: Record<string, boolean> = {}
    const name = formData.get('name') as string
    const value = formData.get('value') as string

    if (!name?.trim()) newErrors.name = true
    if (!value || Number(value) <= 0) newErrors.value = true

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const inputClass = (field: string) =>
    `w-full px-4 py-2.5 bg-slate-50 rounded-xl focus:ring-2 focus:bg-white transition-all outline-none ${
      errors[field]
        ? 'border-2 border-red-400 focus:ring-red-400'
        : 'border border-slate-200 focus:ring-purple-500'
    }`

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow h-fit">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 to-red-500"></div>
      <form action={async (formData) => {
        if (isSubmitting) return
        if (!validate(formData)) return
        setIsSubmitting(true)
        try {
          formData.set('type', type)
          await addDiscount(formData)
          const form = document.getElementById('add-discount-form') as HTMLFormElement
          if (form) form.reset()
          router.refresh()
        } catch (e) {
          showError((e as Error).message || 'Failed to add discount', 'Save Error')
        } finally {
          setIsSubmitting(false)
        }
      }} id="add-discount-form" className="w-full mt-2">
        <h2 className="font-semibold text-lg text-slate-800 mb-5 flex items-center gap-2">
          <Tag size={20} className="text-orange-500" />
          Create Discount Rule
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Rule Name</label>
            <input
              name="name"
              placeholder="e.g. Summer Sale 20%"
              onChange={() => errors.name && setErrors(prev => ({ ...prev, name: false }))}
              className={inputClass('name')}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Coupon Code (Optional)</label>
            <input
              name="code"
              placeholder="e.g. SUMMER20"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all outline-none font-mono uppercase"
            />
            <p className="text-xs text-slate-400 mt-1">Leave empty if automatically applied to all customers.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <CustomDropdown
                options={typeOptions}
                value={type}
                onChange={setType}
                label="Discount Type"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Value</label>
              <input
                name="value"
                type="number"
                step="0.01"
                placeholder={type === 'percent' ? 'e.g. 20' : 'e.g. 50.00'}
                onChange={() => errors.value && setErrors(prev => ({ ...prev, value: false }))}
                className={inputClass('value')}
              />
            </div>
          </div>

          <button type="submit" disabled={isSubmitting} className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-red-500 hover:to-orange-400 text-white px-4 py-3 rounded-xl transition-all font-medium shadow-sm active:scale-[0.98] mt-2 disabled:opacity-50 disabled:cursor-not-allowed">
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Plus size={18} />
                Create Rule
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
