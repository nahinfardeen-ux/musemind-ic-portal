export function SkeletonTaskCard() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-3" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
      <div className="flex items-center gap-2">
        <div className="skeleton h-5 w-20 rounded-full" />
        <div className="skeleton h-4 w-16" />
      </div>
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-3 w-3/4" />
      <div className="flex items-center gap-4 pt-1">
        <div className="skeleton h-3 w-16" />
        <div className="skeleton h-3 w-16" />
        <div className="skeleton h-6 w-6 rounded-full ml-auto" />
      </div>
    </div>
  );
}

export function SkeletonProjectCard() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
      <div className="skeleton h-5 w-24" />
      <div className="skeleton h-2 w-full rounded-full" />
      <div className="flex gap-2">
        <div className="skeleton h-5 w-14 rounded-full" />
        <div className="skeleton h-5 w-16 rounded-full" />
      </div>
      <div className="flex -space-x-1">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="skeleton w-6 h-6 rounded-full border-2 border-white" />
        ))}
      </div>
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 px-4 py-3 bg-white border-b border-gray-100">
      <div className="skeleton h-4 w-2/5" />
      <div className="skeleton h-4 w-1/12 rounded-full" />
      <div className="skeleton h-4 w-1/12 rounded-full" />
      <div className="skeleton h-4 w-1/12" />
      <div className="skeleton h-4 w-1/12" />
      <div className="skeleton h-4 w-1/12" />
      <div className="skeleton w-6 h-6 rounded-full ml-auto" />
    </div>
  );
}
