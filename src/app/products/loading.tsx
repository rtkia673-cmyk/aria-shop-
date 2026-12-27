export default function ProductsLoading() {
  return (
    <div className="container flex flex-col gap-6 py-8 lg:flex-row">
      <aside className="w-full flex-none lg:w-64">
        <div className="card h-96 animate-pulse bg-slate-100" />
      </aside>
      <div className="flex-1">
        <div className="card h-20 animate-pulse bg-slate-100" />
        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="card overflow-hidden">
              <div className="aspect-square animate-pulse bg-slate-100" />
              <div className="space-y-3 p-4">
                <div className="h-3 w-2/3 animate-pulse rounded-full bg-slate-100" />
                <div className="h-3 w-1/2 animate-pulse rounded-full bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
