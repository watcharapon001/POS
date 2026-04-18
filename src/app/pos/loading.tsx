export default function Loading() {
  return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100">
      <div className="text-center">
        <div className="relative w-16 h-16 mx-auto mb-6">
          <div className="absolute inset-0 border-4 border-slate-200 rounded-full" />
          <div className="absolute inset-0 border-4 border-transparent border-t-indigo-500 rounded-full animate-spin" />
        </div>
        <p className="text-slate-500 text-sm font-medium animate-pulse">Loading POS Terminal...</p>
      </div>
    </div>
  )
}
