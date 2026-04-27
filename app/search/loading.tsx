import { Navbar } from "@/components/navbar"
import { Skeleton } from "@/components/ui/skeleton"

export default function SearchLoading() {
  return (
    <main className="min-h-screen pb-8">
      <Navbar selectedCount={0} />
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="mb-4 rounded-full border border-border bg-card p-3">
          <Skeleton className="h-6 w-full rounded-full" />
        </div>
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="rounded-lg border border-border p-5">
              <Skeleton className="mb-3 h-5 w-1/3" />
              <Skeleton className="mb-3 h-4 w-full" />
              <Skeleton className="mb-3 h-4 w-3/4" />
              <div className="flex gap-3">
                <Skeleton className="h-4 w-14" />
                <Skeleton className="h-4 w-14" />
                <Skeleton className="h-4 w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
