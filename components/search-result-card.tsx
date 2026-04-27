"use client"

import Link from "next/link"
import { Star, GitFork, CircleAlert, Clock, Check, Plus, ExternalLink } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export interface SearchRepo {
  id: string
  name: string
  owner: string
  description: string
  stars: number
  forks: number
  openIssues: number
  language: string
  languageColor: string
  lastUpdated: string
  isLoading?: boolean
  fullName?: string
  aiSummary?: string | null
}

interface SearchResultCardProps {
  repo: SearchRepo
  isSelected: boolean
  onToggleSelect: (repo: SearchRepo) => void
  canSelect: boolean
}

function formatNumber(num: number): string {
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, "") + "k"
  }
  return num.toString()
}

function isInactive(lastUpdated: string): boolean {
  const lastDate = new Date(lastUpdated)
  const oneYearAgo = new Date()
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)
  return lastDate < oneYearAgo
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffDays < 7) {
    return `${diffDays}d ago`
  } else if (diffDays < 30) {
    return `${Math.floor(diffDays / 7)}w ago`
  } else if (diffDays < 365) {
    return `${Math.floor(diffDays / 30)}mo ago`
  } else {
    return `${Math.floor(diffDays / 365)}y ago`
  }
}

export function SearchResultCard({ repo, isSelected, onToggleSelect, canSelect }: SearchResultCardProps) {
  const inactive = isInactive(repo.lastUpdated)
  const highIssues = repo.openIssues > 1000

  return (
    <Card className="p-5 border-[0.5px] hover:shadow-md transition-all">
      <div className="flex flex-col gap-3">
        {/* Header: Name + Owner */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-foreground truncate">{repo.name}</h3>
            <p className="text-sm text-muted-foreground truncate">{repo.owner}</p>
          </div>
          
          {/* Warning badges */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {inactive && (
              <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-400 dark:border-amber-800 text-xs" role="status" aria-label="Repository is inactive">
                <Clock className="size-3 mr-1" />
                Inactive?
              </Badge>
            )}
            {highIssues && (
              <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-400 dark:border-red-800 text-xs" role="status" aria-label="High open issues warning">
                <CircleAlert className="size-3 mr-1" />
                High issues
              </Badge>
            )}
          </div>
        </div>

        {/* AI Summary or Loading skeleton */}
        {repo.isLoading ? (
          <div className="space-y-2">
            <div className="h-4 bg-muted rounded animate-pulse w-full" />
            <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {repo.aiSummary || repo.description}
          </p>
        )}

        {/* Health signals row */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
          <div className="flex items-center gap-1">
            <Star className="size-4" />
            <span>{formatNumber(repo.stars)}</span>
          </div>
          <div className="flex items-center gap-1">
            <GitFork className="size-4" />
            <span>{formatNumber(repo.forks)}</span>
          </div>
          <div className="flex items-center gap-1">
            <CircleAlert className="size-4" />
            <span>{formatNumber(repo.openIssues)} issues</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className="size-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: repo.languageColor }}
            />
            <span>{repo.language}</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground/70">
            <Clock className="size-3.5" />
            <span>{formatDate(repo.lastUpdated)}</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 pt-1">
          {repo.fullName ? (
            <Button variant="outline" size="sm" className="gap-1.5 rounded-full text-xs" asChild>
              <Link href={`/repo/${repo.fullName}`}>
                <ExternalLink className="size-3.5" />
                View details
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="sm" className="gap-1.5 rounded-full text-xs">
              <ExternalLink className="size-3.5" />
              View details
            </Button>
          )}
          <Button
            size="sm"
            onClick={() => onToggleSelect(repo)}
            disabled={!canSelect && !isSelected}
            aria-label={isSelected ? `Remove ${repo.name} from compare` : `Add ${repo.name} to compare`}
            className={cn(
              "gap-1.5 rounded-full text-xs",
              isSelected
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            )}
          >
            {isSelected ? (
              <>
                <Check className="size-3.5" />
                Added
              </>
            ) : (
              <>
                <Plus className="size-3.5" />
                Compare
              </>
            )}
          </Button>
        </div>
      </div>
    </Card>
  )
}
