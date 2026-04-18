'use client'

import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Check, Search } from 'lucide-react'

export interface DropdownOption {
  value: string
  label: string
  icon?: React.ReactNode
  description?: string
}

interface CustomDropdownProps {
  options: DropdownOption[]
  value: string | null
  onChange: (value: string) => void
  placeholder?: string
  label?: string
  icon?: React.ReactNode
  searchable?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'outlined' | 'filled'
  className?: string
  error?: boolean
}

export default function CustomDropdown({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  label,
  icon,
  searchable = false,
  size = 'md',
  variant = 'default',
  className = '',
  error = false
}: CustomDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const selectedOption = options.find(o => o.value === value)

  // Close on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // Focus search on open
  useEffect(() => {
    if (isOpen && searchable && searchRef.current) {
      searchRef.current.focus()
    }
  }, [isOpen, searchable])

  const filteredOptions = search
    ? options.filter(o => o.label.toLowerCase().includes(search.toLowerCase()))
    : options

  const sizeClasses = {
    sm: 'px-3 py-2 text-xs',
    md: 'px-4 py-3 text-sm',
    lg: 'px-5 py-4 text-base'
  }

  const variantClasses = {
    default: 'bg-white border border-slate-200 hover:border-slate-300 shadow-sm',
    outlined: 'bg-transparent border-2 border-slate-300 hover:border-indigo-400',
    filled: 'bg-slate-100 border border-transparent hover:bg-slate-50'
  }

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      {label && (
        <label className={`block text-xs font-bold mb-1.5 uppercase tracking-wider ${error ? 'text-red-500' : 'text-slate-500'}`}>
          {label} {error && <span className="text-red-400 text-xs">*</span>}
        </label>
      )}

      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-full flex items-center justify-between gap-3 rounded-xl font-bold transition-all duration-200 cursor-pointer
          ${sizeClasses[size]}
          ${error
            ? 'bg-red-50 border border-red-300 hover:border-red-400'
            : variantClasses[variant]
          }
          ${isOpen ? 'ring-2 ring-indigo-500 border-indigo-500 shadow-md shadow-indigo-100' : ''}
        `}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {selectedOption ? (
            <div className="flex items-center gap-2 min-w-0">
              {(selectedOption.icon || icon) && <span className="text-indigo-500 flex-shrink-0">{selectedOption.icon || icon}</span>}
              <span className="text-slate-800 truncate">{selectedOption.label}</span>
            </div>
          ) : (
            <>
              {icon && <span className="text-indigo-500 flex-shrink-0">{icon}</span>}
              <span className="text-slate-400">{placeholder}</span>
            </>
          )}
        </div>
        <ChevronDown
          size={16}
          className={`text-slate-400 flex-shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-indigo-500' : ''}`}
        />
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute z-50 mt-2 w-full min-w-[200px] bg-white border border-slate-200 rounded-2xl shadow-2xl shadow-slate-200/50 overflow-hidden animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-150">
          {/* Search Input */}
          {searchable && (
            <div className="p-2 border-b border-slate-100">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  ref={searchRef}
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-100 rounded-xl outline-none focus:bg-white focus:border-indigo-300 transition-all"
                />
              </div>
            </div>
          )}

          {/* Options List */}
          <div className="max-h-60 overflow-y-auto py-1.5 custom-scrollbar">
            {filteredOptions.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-slate-400">
                No results found
              </div>
            ) : (
              filteredOptions.map((option, idx) => {
                const isSelected = option.value === value
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onChange(option.value)
                      setIsOpen(false)
                      setSearch('')
                    }}
                    className={`
                      w-full flex items-center gap-3 px-4 py-3 text-left transition-all duration-100 cursor-pointer
                      ${isSelected
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-slate-700 hover:bg-slate-50'
                      }
                    `}
                  >
                    {/* Option Icon */}
                    {option.icon && (
                      <span className={`flex-shrink-0 ${isSelected ? 'text-indigo-500' : 'text-slate-400'}`}>
                        {option.icon}
                      </span>
                    )}

                    {/* Option Text */}
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-semibold truncate ${isSelected ? 'text-indigo-700' : 'text-slate-700'}`}>
                        {option.label}
                      </div>
                      {option.description && (
                        <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                          {option.description}
                        </div>
                      )}
                    </div>

                    {/* Checkmark */}
                    {isSelected && (
                      <div className="flex-shrink-0 w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center">
                        <Check size={12} className="text-white" strokeWidth={3} />
                      </div>
                    )}
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}

      {/* Scoped scrollbar style */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 999px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  )
}
