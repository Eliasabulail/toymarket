/** Route-level loading UI: skeleton shell while the segment streams in. */
export default function Loading() {
  return (
    <div className="py-6" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-8 w-2/5 rounded-full" />
      <div className="skeleton mt-3 h-4 w-3/5 rounded-full" />
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="rounded-[28px] bg-white p-3 shadow-card">
            <div className="skeleton aspect-[4/3] rounded-[22px]" />
            <div className="space-y-2 p-2">
              <div className="skeleton h-4 w-4/5 rounded" />
              <div className="skeleton h-4 w-2/5 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
