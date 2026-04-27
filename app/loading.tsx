import { Navbar } from "@/components/navbar"
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <main className="min-h-screen pb-8">
      <Navbar selectedCount={0} />
      <div className="py-20 text-center">
        <Skeleton className="mx-auto h-12 w-3/4 max-w-2xl rounded-lg" />
        <Skeleton className="mx-auto mt-6 h-6 w-1/2 max-w-md rounded-lg" />
      </div>
      <section className="py-8 pb-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Skeleton className="mb-6 h-6 w-48" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="rounded-lg border border-border p-5">
                <Skeleton className="mb-2 h-5 w-2/3" />
                <Skeleton className="mb-4 h-4 w-1/2" />
                <Skeleton className="mb-4 h-4 w-4/5" />
                <div className="flex gap-3">
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-4 w-16" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
