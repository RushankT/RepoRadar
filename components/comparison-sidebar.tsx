"use client"

import { X, ArrowRight, Search, Plus, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface ComparisonRepo {
  owner: string
  name: string
  full_name?: string
}

interface ComparisonSidebarProps {
  selectedRepos: ComparisonRepo[]
  onRemoveRepo: (repo: ComparisonRepo) => void
  onCompare: () => void
}

export function ComparisonSidebar({ selectedRepos, onRemoveRepo, onCompare }: ComparisonSidebarProps) {
  const canCompare = selectedRepos.length === 2

  return (
    <div className="sticky top-24">
      <Card className="p-5 border-[0.5px]">
        <h2 className="font-semibold text-foreground mb-4">Your comparison</h2>

        {/* Comparison slots */}
        <div className="space-y-3 mb-5">
          {/* Slot 1 */}
          <ComparisonSlot
            repo={selectedRepos[0]}
            onRemove={selectedRepos[0] ? () => onRemoveRepo(selectedRepos[0]) : undefined}
            slotNumber={1}
          />

          {/* Slot 2 */}
          <ComparisonSlot
            repo={selectedRepos[1]}
            onRemove={selectedRepos[1] ? () => onRemoveRepo(selectedRepos[1]) : undefined}
            slotNumber={2}
          />
        </div>

        {/* Compare button */}
        <Button
          onClick={onCompare}
          disabled={!canCompare}
          className={cn(
            "w-full gap-2 rounded-full",
            canCompare
              ? "bg-primary text-primary-foreground hover:bg-primary/90"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          )}
        >
          Compare now
          <ArrowRight className="size-4" />
        </Button>

        {/* How it works section */}
        <div className="mt-6 pt-5 border-t border-border">
          <h3 className="text-sm font-medium text-foreground mb-3">How it works</h3>
          <div className="space-y-3">
            <Step number={1} icon={<Search className="size-3.5" />} text="Search for repositories" />
            <Step number={2} icon={<Plus className="size-3.5" />} text="Add two repos to compare" />
            <Step number={3} icon={<Sparkles className="size-3.5" />} text="Compare with AI insights" />
          </div>
        </div>
      </Card>
    </div>
  )
}

interface ComparisonSlotProps {
  repo?: ComparisonRepo
  onRemove?: () => void
  slotNumber: number
}

function ComparisonSlot({ repo, onRemove, slotNumber }: ComparisonSlotProps) {
  if (repo) {
    return (
      <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-accent border border-primary">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-accent-foreground truncate">
            {repo.owner}/{repo.name}
          </p>
        </div>
        <button
          onClick={onRemove}
          className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
        >
          <X className="size-4" />
        </button>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-dashed border-border">
      <Plus className="size-4 text-muted-foreground" />
      <span className="text-sm text-muted-foreground">Add repo {slotNumber}</span>
    </div>
  )
}

interface StepProps {
  number: number
  icon: React.ReactNode
  text: string
}

function Step({ number, icon, text }: StepProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center justify-center size-6 rounded-full bg-muted text-muted-foreground text-xs font-medium">
        {number}
      </div>
      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
        {icon}
        <span>{text}</span>
      </div>
    </div>
  )
}
