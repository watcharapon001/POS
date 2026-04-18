export default function LoadingSkeleton() {
  return (
    <div className="p-8 max-w-6xl mx-auto animate-pulse">
      {/* Header skeleton */}
      <div className="mb-8 flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-200 rounded-xl" />
          <div>
            <div className="h-7 bg-slate-200 rounded-lg w-48 mb-2" />
            <div className="h-4 bg-slate-100 rounded-lg w-64" />
          </div>
        </div>
        <div className="h-10 bg-slate-200 rounded-xl w-32" />
      </div>

      {/* Cards skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-5">
            <div className="w-16 h-16 bg-slate-200 rounded-2xl" />
            <div>
              <div className="h-4 bg-slate-200 rounded w-24 mb-2" />
              <div className="h-8 bg-slate-200 rounded w-32" />
            </div>
          </div>
        ))}
      </div>

      {/* Table skeleton */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-200 rounded-xl" />
          <div className="h-6 bg-slate-200 rounded-lg w-48" />
        </div>
        <div className="p-4 space-y-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="flex items-center gap-4 px-2">
              <div className="w-8 h-8 bg-slate-200 rounded-full" />
              <div className="flex-1 h-4 bg-slate-100 rounded" />
              <div className="w-16 h-4 bg-slate-200 rounded" />
              <div className="w-20 h-4 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
