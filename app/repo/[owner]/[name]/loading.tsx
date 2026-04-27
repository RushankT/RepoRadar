import { Navbar } from "@/components/navbar"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft } from "lucide-react"

export default function RepoLoading() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar selectedCount={0} />
      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-5xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors">
            <ArrowLeft className="size-4" />
            Search results
          </div>
        </div>
      </div>
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8">
          <header className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <Skeleton className="mb-2 h-8 w-56" />
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-10 w-36 rounded-md" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-8 w-24 rounded-full" />
              <Skeleton className="h-8 w-20 rounded-full" />
            </div>
          </header>

          <Card className="border-[0.5px] border-l-4 border-l-primary p-5">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">AI Summary</span>
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          </Card>

          <section>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Card key={i} className="border-[0.5px] p-4">
                  <div className="flex flex-col gap-1">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="mt-1 h-6 w-20" />
                  </div>
                </Card>
              ))}
            </div>
          </section>

          <Card className="border-[0.5px] p-6">
            <Skeleton className="mb-4 h-6 w-32" />
            {Array.from({ length: 8 }).map((_, index) => (
              <Skeleton
                key={index}
                className={`mb-2 h-4 ${index % 3 === 0 ? "w-full" : index % 3 === 1 ? "w-5/6" : "w-4/5"}`}
              />
            ))}
          </Card>
        </div>
      </main>
    </div>
  )
}
