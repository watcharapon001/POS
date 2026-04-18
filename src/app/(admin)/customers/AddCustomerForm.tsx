'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Users } from 'lucide-react'
import { addCustomer } from '@/modules/customers/application/customerActions'
import { useErrorStore } from '@/store/useErrorStore'

export default function AddCustomerForm() {
  const router = useRouter()
  const showError = useErrorStore(s => s.showError)
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validate = (formData: FormData): boolean => {
    const newErrors: Record<string, boolean> = {}
    const name = formData.get('name') as string
    const phone = formData.get('phone') as string

    if (!name?.trim()) newErrors.name = true
    if (!phone?.trim() || phone.length < 9) newErrors.phone = true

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
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-500 to-rose-500"></div>
      <form action={async (formData) => {
        if (isSubmitting) return
        if (!validate(formData)) return
        setIsSubmitting(true)
        try {
          await addCustomer(formData)
          const form = document.getElementById('add-customer-form') as HTMLFormElement
          if (form) form.reset()
          router.refresh()
        } catch (e) {
          showError((e as Error).message || 'Failed to add customer', 'Save Error')
        } finally {
          setIsSubmitting(false)
        }
      }} id="add-customer-form" className="w-full mt-2">
        <h2 className="font-semibold text-lg text-slate-800 mb-5 flex items-center gap-2">
          <Users size={20} className="text-pink-500" />
          Add New Member
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Full Name</label>
            <input
              name="name"
              placeholder="e.g. John Doe"
              onChange={() => errors.name && setErrors(prev => ({ ...prev, name: false }))}
              className={inputClass('name')}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Phone Number</label>
            <input
              name="phone"
              type="tel"
              placeholder="e.g. 0812345678"
              onChange={() => errors.phone && setErrors(prev => ({ ...prev, phone: false }))}
              className={inputClass('phone')}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Starting Points (Optional)</label>
            <input
              name="points"
              type="number"
              defaultValue="0"
              min="0"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all outline-none"
            />
          </div>

          <button type="submit" disabled={isSubmitting} className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-rose-500 hover:to-pink-400 text-white px-4 py-3 rounded-xl transition-all font-medium shadow-sm active:scale-[0.98] mt-2 disabled:opacity-50 disabled:cursor-not-allowed">
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Plus size={18} />
                Create Member
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
