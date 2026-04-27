import { Radar, Moon, Sun, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

function CompareNavbarSkeleton() {
  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Radar className="size-5" />
            </div>
            <span className="text-lg font-medium text-foreground">Repo Radar</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <ArrowLeft className="size-4" />
            Back to results
          </div>
          <Button variant="ghost" size="icon" disabled>
            <Sun className="size-5" />
          </Button>
        </div>
      </div>
    </nav>
  )
}

export default function CompareLoading() {
  return (
    <div className="min-h-screen bg-background">
      <CompareNavbarSkeleton />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <Skeleton className="mx-auto mb-4 h-8 w-48" />
          <div className="flex items-center justify-center gap-3">
            <Skeleton className="h-10 w-32 rounded-full" />
            <span className="font-medium text-muted-foreground">vs</span>
            <Skeleton className="h-10 w-32 rounded-full" />
          </div>
        </div>

        <section className="mb-8">
          <Card className="overflow-hidden">
            <div className="grid grid-cols-3 border-b border-border">
              <div className="bg-muted/50 p-4">
                <span className="text-sm font-medium text-muted-foreground">Metric</span>
              </div>
              <div className="border-l border-border p-4 text-center">
                <Skeleton className="mx-auto h-4 w-24" />
              </div>
              <div className="border-l border-border p-4 text-center">
                <Skeleton className="mx-auto h-4 w-24" />
              </div>
            </div>
            {Array.from({ length: 7 }).map((_, index) => (
              <div key={index} className="grid grid-cols-3 border-b border-border last:border-b-0">
                <div className="bg-muted/30 p-4">
                  <Skeleton className="h-4 w-20" />
                </div>
                <div className="border-l border-border p-4">
                  <Skeleton className="mx-auto h-4 w-16" />
                </div>
                <div className="border-l border-border p-4">
                  <Skeleton className="mx-auto h-4 w-16" />
                </div>
              </div>
            ))}
          </Card>
        </section>
      </main>
    </div>
  )
}
