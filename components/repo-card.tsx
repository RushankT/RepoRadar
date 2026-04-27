"use client"

import Link from "next/link"
import { Star, GitFork, Plus, Check } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export interface Repo {
  id: string
  name: string
  owner: string
  description: string
  stars: number
  forks: number
  language: string
  languageColor: string
  fullName?: string
  aiSummary?: string | null
  isSummaryLoading?: boolean
}

interface RepoCardProps {
  repo: Repo
  isSelected: boolean
  onToggleSelect: (repo: Repo) => void
  canSelect: boolean
}

function formatNumber(num: number): string {
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, "") + "k"
  }
  return num.toString()
}

export function RepoCard({ repo, isSelected, onToggleSelect, canSelect }: RepoCardProps) {
  return (
    <Card className="group relative p-5 hover:shadow-md transition-all cursor-pointer border-[0.5px]">
      {/* Add to comparison button */}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={(e) => {
          e.stopPropagation()
          onToggleSelect(repo)
        }}
        disabled={!canSelect && !isSelected}
        aria-label={isSelected ? `Remove ${repo.name} from compare` : `Add ${repo.name} to compare`}
        className={cn(
          "absolute top-3 right-3 transition-all",
          isSelected
            ? "bg-primary text-primary-foreground hover:bg-primary/90"
            : "opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-primary hover:bg-accent"
        )}
      >
        {isSelected ? <Check className="size-4" /> : <Plus className="size-4" />}
      </Button>

      {/* Repo name and owner */}
      <div className="mb-2 pr-8">
        {repo.fullName ? (
          <Link href={`/repo/${repo.fullName}`} className="block">
            <h3 className="font-semibold text-foreground truncate hover:text-primary transition-colors">{repo.name}</h3>
            <p className="text-sm text-muted-foreground truncate">{repo.owner}</p>
          </Link>
        ) : (
          <>
            <h3 className="font-semibold text-foreground truncate">{repo.name}</h3>
            <p className="text-sm text-muted-foreground truncate">{repo.owner}</p>
          </>
        )}
      </div>

      {/* AI Summary */}
      {repo.isSummaryLoading ? (
        <div className="mb-4">
          <Skeleton className="h-4 w-4/5" />
        </div>
      ) : (
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {repo.aiSummary || repo.description}
        </p>
      )}

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Star className="size-4" />
          <span>{formatNumber(repo.stars)}</span>
        </div>
        <div className="flex items-center gap-1">
          <GitFork className="size-4" />
          <span>{formatNumber(repo.forks)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="size-3 rounded-full"
            style={{ backgroundColor: repo.languageColor }}
          />
          <span>{repo.language}</span>
        </div>
      </div>
    </Card>
  )
}
