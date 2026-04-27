"use client"

import { X, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface CompareBarRepo {
  owner: string
  name: string
  full_name?: string
}

interface CompareBarProps {
  selectedRepos: CompareBarRepo[]
  onRemoveRepo: (repo: CompareBarRepo) => void
  onCompare: () => void
}

export function CompareBar({ selectedRepos, onRemoveRepo, onCompare }: CompareBarProps) {
  const canCompare = selectedRepos.length === 2

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-t border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Comparison slots */}
          <div className="flex items-center gap-3 flex-1">
            {/* Slot 1 */}
            <ComparisonSlot
              repo={selectedRepos[0]}
              onRemove={selectedRepos[0] ? () => onRemoveRepo(selectedRepos[0]) : undefined}
              placeholder="+ add first repo"
            />

            <span className="text-muted-foreground text-sm">vs</span>

            {/* Slot 2 */}
            <ComparisonSlot
              repo={selectedRepos[1]}
              onRemove={selectedRepos[1] ? () => onRemoveRepo(selectedRepos[1]) : undefined}
              placeholder="+ add second repo"
            />
          </div>

          {/* Compare button */}
          <Button
            onClick={onCompare}
            disabled={!canCompare}
            className={cn(
              "gap-2 rounded-full px-6",
              canCompare
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "bg-muted text-muted-foreground"
            )}
          >
            Compare now
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

interface ComparisonSlotProps {
  repo?: CompareBarRepo
  onRemove?: () => void
  placeholder: string
}

function ComparisonSlot({ repo, onRemove, placeholder }: ComparisonSlotProps) {
  if (repo) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-accent border border-primary text-sm">
        <span className="text-accent-foreground font-medium">
          {repo.owner}/{repo.name}
        </span>
        <button
          onClick={onRemove}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="size-4" />
        </button>
      </div>
    )
  }

  return (
    <div className="flex items-center px-4 py-2 rounded-full border border-dashed border-border text-sm text-muted-foreground">
      {placeholder}
    </div>
  )
}
