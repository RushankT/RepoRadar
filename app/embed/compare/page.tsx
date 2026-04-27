"use client"

import { useState } from "react"
import { Radar, Star, GitFork, CircleDot, Clock, Code, ExternalLink, Copy, Check } from "lucide-react"
import { toast } from "sonner"

// Mock data for the two repos being compared
const repoData = {
  "tanstack/query": {
    name: "tanstack/query",
    displayName: "TanStack Query",
    stars: 42800,
    forks: 2900,
    openIssues: 87,
    lastPush: "2 days ago",
    lastPushDays: 2,
    language: "TypeScript",
    strengths: [
      "Excellent caching and background sync capabilities",
      "Large ecosystem with devtools and integrations",
      "Framework-agnostic with adapters for React, Vue, Solid"
    ],
    weaknesses: [
      "Steeper learning curve for complex use cases",
      "Can be overkill for simple data fetching needs",
      "Bundle size is larger than minimal alternatives"
    ]
  },
  "pmndrs/zustand": {
    name: "pmndrs/zustand",
    displayName: "Zustand",
    stars: 48200,
    forks: 1480,
    openIssues: 12,
    lastPush: "5 days ago",
    lastPushDays: 5,
    language: "TypeScript",
    strengths: [
      "Minimal API surface with almost no boilerplate",
      "Tiny bundle size (~1KB gzipped)",
      "Works seamlessly outside React components"
    ],
    weaknesses: [
      "No built-in devtools (requires middleware)",
      "Less opinionated, may lead to inconsistent patterns",
      "No built-in support for server state or caching"
    ]
  }
}

type RepoKey = keyof typeof repoData

function getActivityStatus(days: number): { color: string; label: string } {
  if (days < 30) return { color: "bg-green-500", label: "Active" }
  if (days < 365) return { color: "bg-amber-500", label: "Stale" }
  return { color: "bg-red-500", label: "Inactive" }
}

function WidgetHeader({ repos }: { repos: [RepoKey, RepoKey] }) {
  const [repo1, repo2] = repos.map(key => repoData[key])

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 border-b border-border">
      {/* Logo */}
      <div className="flex items-center gap-1.5">
        <div className="flex items-center justify-center size-5 rounded bg-primary text-primary-foreground">
          <Radar className="size-3" />
        </div>
        <span className="text-sm font-medium text-foreground">Repo Radar</span>
      </div>

      {/* Repo pills */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="px-2.5 py-1 text-xs font-medium bg-muted rounded-full text-foreground">
          {repo1.name}
        </span>
        <span className="text-xs text-muted-foreground">vs</span>
        <span className="px-2.5 py-1 text-xs font-medium bg-muted rounded-full text-foreground">
          {repo2.name}
        </span>
      </div>

      {/* Full comparison link */}
      <a
        href={`/compare?repos=${repos.join(",")}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1 text-xs text-primary hover:underline"
      >
        View full comparison
        <ExternalLink className="size-3" />
      </a>
    </div>
  )
}

function CompactHealthTable({ repos }: { repos: [RepoKey, RepoKey] }) {
  const [repo1, repo2] = repos.map(key => repoData[key])

  const rows = [
    {
      label: "Stars",
      icon: Star,
      values: [repo1.stars, repo2.stars],
      format: (v: number) => v.toLocaleString(),
      higherIsBetter: true
    },
    {
      label: "Forks",
      icon: GitFork,
      values: [repo1.forks, repo2.forks],
      format: (v: number) => v.toLocaleString(),
      higherIsBetter: true
    },
    {
      label: "Open Issues",
      icon: CircleDot,
      values: [repo1.openIssues, repo2.openIssues],
      format: (v: number) => v.toLocaleString(),
      higherIsBetter: false
    },
    {
      label: "Last Push",
      icon: Clock,
      values: [repo1.lastPushDays, repo2.lastPushDays],
      format: (_: number, idx: number) => [repo1.lastPush, repo2.lastPush][idx],
      higherIsBetter: false,
      showActivity: true
    },
    {
      label: "Language",
      icon: Code,
      values: [repo1.language, repo2.language],
      format: (v: string) => v,
      isString: true
    }
  ]

  return (
    <div className="border-b border-border">
      {/* Header */}
      <div className="grid grid-cols-3 border-b border-border text-xs">
        <div className="p-2.5 bg-muted/50 text-muted-foreground font-medium">
          Metric
        </div>
        <div className="p-2.5 text-center border-l border-border font-medium text-foreground truncate">
          {repo1.name}
        </div>
        <div className="p-2.5 text-center border-l border-border font-medium text-foreground truncate">
          {repo2.name}
        </div>
      </div>

      {/* Rows */}
      {rows.map((row, idx) => {
        const Icon = row.icon
        let winner: number | null = null

        if (!row.isString && typeof row.values[0] === "number" && typeof row.values[1] === "number") {
          if (row.higherIsBetter) {
            winner = row.values[0] > row.values[1] ? 0 : row.values[0] < row.values[1] ? 1 : null
          } else {
            winner = row.values[0] < row.values[1] ? 0 : row.values[0] > row.values[1] ? 1 : null
          }
        }

        return (
          <div
            key={row.label}
            className={`grid grid-cols-3 text-xs ${idx < rows.length - 1 ? "border-b border-border" : ""}`}
          >
            <div className="flex items-center gap-1.5 p-2.5 bg-muted/30">
              <Icon className="size-3 text-muted-foreground shrink-0" />
              <span className="text-foreground">{row.label}</span>
            </div>
            {[0, 1].map((i) => {
              const isWinner = winner === i
              const value = row.values[i]
              const activity = row.showActivity ? getActivityStatus(value as number) : null

              return (
                <div
                  key={i}
                  className={`flex items-center justify-center gap-1.5 p-2.5 border-l border-border ${
                    isWinner ? "bg-accent" : ""
                  }`}
                >
                  {activity && (
                    <span className={`size-1.5 rounded-full shrink-0 ${activity.color}`} />
                  )}
                  <span className={`${isWinner ? "font-medium text-accent-foreground" : "text-foreground"}`}>
                    {row.format(value as never, i)}
                  </span>
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

function ProConCards({ repos }: { repos: [RepoKey, RepoKey] }) {
  const [repo1, repo2] = repos.map(key => repoData[key])

  return (
    <div className="grid md:grid-cols-2 gap-4 p-4">
      {[repo1, repo2].map((repo) => (
        <div key={repo.name} className="space-y-3">
          <h4 className="text-sm font-medium text-foreground">{repo.displayName}</h4>

          {/* Strengths */}
          <div className="p-3 rounded-lg bg-accent/50 border border-accent">
            <h5 className="text-xs font-medium text-accent-foreground mb-2">Strengths</h5>
            <ul className="space-y-1">
              {repo.strengths.map((s, i) => (
                <li key={i} className="text-xs text-foreground flex items-start gap-1.5">
                  <span className="text-primary mt-0.5">•</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Weaknesses */}
          <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900">
            <h5 className="text-xs font-medium text-amber-800 dark:text-amber-200 mb-2">Weaknesses</h5>
            <ul className="space-y-1">
              {repo.weaknesses.map((w, i) => (
                <li key={i} className="text-xs text-foreground flex items-start gap-1.5">
                  <span className="text-amber-600 dark:text-amber-400 mt-0.5">•</span>
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  )
}

function WidgetFooter({ repos }: { repos: [RepoKey, RepoKey] }) {
  const [copied, setCopied] = useState(false)

  const embedCode = `<iframe src="https://reporadar.dev/embed/compare?repos=${repos.join(",")}" width="100%" height="600" frameborder="0"></iframe>`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(embedCode)
      toast.success("Embed code copied")
    } catch {
      // Fallback for browsers that don't support clipboard API
      const textArea = document.createElement("textarea")
      textArea.value = embedCode
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand("copy")
      document.body.removeChild(textArea)
      toast.success("Embed code copied")
    }
  }

  return (
    <div className="flex items-center justify-between p-3 border-t border-border">
      <span className="text-xs text-muted-foreground">
        Powered by Repo Radar
      </span>
      <button
        onClick={handleCopy}
        className="flex items-center gap-1 text-xs text-primary hover:underline"
      >
        {copied ? (
          <>
            <Check className="size-3" />
            Copied!
          </>
        ) : (
          <>
            <Copy className="size-3" />
            Embed this comparison
          </>
        )}
      </button>
    </div>
  )
}

export default function EmbedComparePage() {
  const repos: [RepoKey, RepoKey] = ["tanstack/query", "pmndrs/zustand"]

  return (
    <div className="min-h-screen bg-transparent">
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <WidgetHeader repos={repos} />
        <CompactHealthTable repos={repos} />
        <ProConCards repos={repos} />
        <WidgetFooter repos={repos} />
      </div>
    </div>
  )
}
