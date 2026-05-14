export const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin">
      <div className="h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full" />
    </div>
  </div>
);

export const CardSkeleton = () => (
  <div className="bg-zinc-900 p-6 rounded-2xl animate-pulse">
    <div className="h-6 bg-zinc-800 rounded w-3/4 mb-4" />
    <div className="h-4 bg-zinc-800 rounded w-full mb-2" />
    <div className="h-4 bg-zinc-800 rounded w-5/6" />
  </div>
);

export const TableSkeleton = () => (
  <div className="space-y-3">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="h-12 bg-zinc-900 rounded animate-pulse" />
    ))}
  </div>
);
