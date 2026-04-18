'use client'

import { useErrorStore } from '@/store/useErrorStore'
import { AlertTriangle, X } from 'lucide-react'
import { useEffect, useRef } from 'react'

export default function ErrorModal() {
  const { isOpen, title, message, closeError } = useErrorStore()
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Auto-close after 5 seconds
  useEffect(() => {
    if (isOpen) {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        closeError()
      }, 5000)
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [isOpen, closeError])

  if (!isOpen) return null

  return (
    <div className="fixed top-4 right-4 z-[9999] w-full max-w-sm animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="bg-white rounded-xl shadow-2xl overflow-hidden border-l-4 border-red-500 shadow-red-100/50">
        {/* Progress bar for auto-close */}
        <div className="h-1 bg-red-100 relative overflow-hidden">
          <div
            className="absolute inset-0 bg-red-500 origin-left"
            style={{ animation: 'shrink 5s linear forwards' }}
          />
        </div>

        <div className="p-4 flex items-start gap-3">
          <div className="w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center flex-shrink-0 border border-red-100">
            <AlertTriangle size={18} className="text-red-500" />
          </div>

          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-bold text-slate-800">{title}</h4>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed break-words">{message}</p>
          </div>

          <button
            onClick={closeError}
            className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes shrink {
          from { transform: scaleX(1); }
          to { transform: scaleX(0); }
        }
      `}</style>
    </div>
  )
}
