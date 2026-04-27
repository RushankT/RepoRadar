"use client"

import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

const FEATURED_COMPARISONS = [
  {
    left: "pmndrs/zustand",
    right: "reduxjs/redux",
    category: "State management",
  },
  {
    left: "tanstack/query",
    right: "vercel/swr",
    category: "Data fetching",
  },
  {
    left: "vitejs/vite",
    right: "webpack/webpack",
    category: "Build tooling",
  },
]

export function FeaturedComparisons() {
  const router = useRouter()

  return (
    <section className="py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
            Try a comparison
          </h2>
          <span className="text-[11px] italic text-muted-foreground">
            Handpicked examples to get you started
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_COMPARISONS.map((comparison) => (
            <Card key={`${comparison.left}-${comparison.right}`} className="relative p-5">
              <Badge
                variant="secondary"
                className="absolute right-3 top-3 border-[0.5px] border-border/50 bg-muted/50 text-muted-foreground"
              >
                Handpicked
              </Badge>

              <div className="mb-3">
                <div className="flex items-center gap-2 text-lg font-bold text-foreground">
                  <span>{comparison.left.split("/")[1]}</span>
                  <span className="text-muted-foreground">vs</span>
                  <span>{comparison.right.split("/")[1]}</span>
                </div>
                <p className="text-sm text-muted-foreground">{comparison.category}</p>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const leftEncoded = encodeURIComponent(comparison.left)
                  const rightEncoded = encodeURIComponent(comparison.right)
                  router.push(`/compare/${leftEncoded}/${rightEncoded}`)
                }}
                className="w-full"
              >
                Compare →
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}