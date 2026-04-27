"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  Radar,
  Moon,
  Sun,
  ArrowLeft,
  X,
  Star,
  GitFork,
  CircleDot,
  Clock,
  GitCommit,
  Code,
  Scale,
  Sparkles,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { InlineFetchError } from "@/components/inline-fetch-error"
import { useCompare } from "@/context/CompareContext"
import { fetchJson, getLanguageColor, splitFullName, type RepoHealthSignals } from "@/lib/repo-client"
import { toast } from "sonner"

type RepoDetailResponse = {
  id: number
  full_name: string
  name: string
  owner: { login: string | null }
  description: string | null
  topics: string[]
  readme: string | null
  healthSignals: RepoHealthSignals
}

type CompareResponse = {
  repoA: { pros: string[]; cons: string[]; bestFor: string }
  repoB: { pros: string[]; cons: string[]; bestFor: string }
  verdict: string
}

function CompareNavbar() {
  const { theme, setTheme } = useTheme()

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Radar className="size-5" />
            </div>
            <span className="text-lg font-medium text-foreground">Repo Radar</span>
          </Link>

          <Link href="/search" className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="size-4" />
            Back to results
          </Link>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="text-muted-foreground hover:text-foreground"
            aria-label="Toggle theme"
          >
            <Sun className="size-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute size-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
        </div>
      </div>
    </nav>
  )
}

function RepoPill({ name, onRemove }: { name: string; onRemove: () => void }) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2">
      <span className="font-medium text-foreground">{name}</span>
      <button onClick={onRemove} className="flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
        <X className="size-3" />
      </button>
    </div>
  )
}

function formatMetricValue(label: string, health: RepoHealthSignals) {
  switch (label) {
    case "Stars":
      return health.stars.toLocaleString()
    case "Forks":
      return health.forks.toLocaleString()
    case "Open Issues":
      return health.openIssues.toLocaleString()
    case "Last Push":
      return health.lastPush ? new Date(health.lastPush).toLocaleDateString() : "Unknown"
    case "Commit Frequency":
      return health.commitFrequency == null ? "Unavailable" : `${health.commitFrequency.toFixed(1)} / week`
    case "Language":
      return health.language || "Unknown"
    case "License":
      return health.license || "None"
    default:
      return ""
  }
}

function HealthSignalsTable({
  repos,
  healthA,
  healthB,
  isLoading,
}: {
  repos: [RepoDetailResponse, RepoDetailResponse]
  healthA: RepoHealthSignals | null
  healthB: RepoHealthSignals | null
  isLoading: boolean
}) {
  const rows = [
    { label: "Stars", icon: Star, higherIsBetter: true },
    { label: "Forks", icon: GitFork, higherIsBetter: true },
    { label: "Open Issues", icon: CircleDot, higherIsBetter: false },
    { label: "Last Push", icon: Clock, higherIsBetter: false },
    { label: "Commit Frequency", icon: GitCommit, higherIsBetter: true },
    { label: "Language", icon: Code, higherIsBetter: null },
    { label: "License", icon: Scale, higherIsBetter: null },
  ] as const

  if (isLoading || !healthA || !healthB) {
    return (
      <Card className="overflow-hidden">
      <table className="w-full text-left">
        <thead>
          <tr className="grid grid-cols-3 border-b border-border">
            <th scope="col" className="bg-muted/50 p-4 font-medium text-muted-foreground text-sm">
              Metric
            </th>
            <th scope="col" className="border-l border-border p-4 text-center">
              <Skeleton className="mx-auto h-4 w-24" />
            </th>
            <th scope="col" className="border-l border-border p-4 text-center">
              <Skeleton className="mx-auto h-4 w-24" />
            </th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 7 }).map((_, index) => (
            <tr key={index} className="grid grid-cols-3 border-b border-border last:border-b-0">
              <td className="bg-muted/30 p-4">
                <Skeleton className="h-4 w-20" />
              </td>
              <td className="border-l border-border p-4">
                <Skeleton className="mx-auto h-4 w-16" />
              </td>
              <td className="border-l border-border p-4">
                <Skeleton className="mx-auto h-4 w-16" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden">
      <table className="w-full text-left">
        <thead>
          <tr className="grid grid-cols-3 border-b border-border">
            <th scope="col" className="bg-muted/50 p-4 font-medium text-muted-foreground text-sm">
              Metric
            </th>
            <th scope="col" className="border-l border-border p-4 text-center font-medium text-foreground">
              {repos[0].full_name}
            </th>
            <th scope="col" className="border-l border-border p-4 text-center font-medium text-foreground">
              {repos[1].full_name}
            </th>
          </tr>
        </thead>
        <tbody>

      {rows.map((row, index) => {
        const leftValue = formatMetricValue(row.label, healthA)
        const rightValue = formatMetricValue(row.label, healthB)
        const leftScore =
          row.label === "Stars"
            ? healthA.stars
            : row.label === "Forks"
              ? healthA.forks
              : row.label === "Open Issues"
                ? healthA.openIssues
                : row.label === "Last Push"
                  ? healthA.lastPush
                    ? new Date(healthA.lastPush).getTime()
                    : 0
                  : row.label === "Commit Frequency"
                    ? healthA.commitFrequency ?? 0
                    : null
        const rightScore =
          row.label === "Stars"
            ? healthB.stars
            : row.label === "Forks"
              ? healthB.forks
              : row.label === "Open Issues"
                ? healthB.openIssues
                : row.label === "Last Push"
                  ? healthB.lastPush
                    ? new Date(healthB.lastPush).getTime()
                    : 0
                  : row.label === "Commit Frequency"
                    ? healthB.commitFrequency ?? 0
                    : null

        let winner: 0 | 1 | null = null
        if (row.higherIsBetter != null && leftScore != null && rightScore != null) {
          if (leftScore === rightScore) {
            winner = null
          } else if (row.higherIsBetter) {
            winner = leftScore > rightScore ? 0 : 1
          } else {
            winner = leftScore < rightScore ? 0 : 1
          }
        }

        return (
          <tr key={row.label} className={`grid grid-cols-3 ${index < rows.length - 1 ? "border-b border-border" : ""}`}>
            <td className="flex items-center gap-2 bg-muted/30 p-4">
              <row.icon className="size-4 text-muted-foreground" />
              <span className="text-sm text-foreground">{row.label}</span>
            </td>
            {[leftValue, rightValue].map((value, columnIndex) => (
              <td
                key={`${row.label}-${columnIndex}`}
                className={`flex items-center justify-center gap-2 border-l border-border p-4 ${winner === columnIndex ? "bg-accent" : ""}`}
              >
                {row.label === "Language" && (
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: getLanguageColor(columnIndex === 0 ? healthA.language : healthB.language) }} />
                )}
                <span className={`text-sm ${winner === columnIndex ? "font-medium text-accent-foreground" : "text-foreground"}`}>{value}</span>
                {row.label === "Open Issues" && Number(value.replace(/,/g, "")) > 1000 ? <Badge variant="destructive" className="text-xs" role="status" aria-label="High open issues warning">High</Badge> : null}
              </td>
            ))}
          </tr>
        )
      })}
      </tbody>
      </table>
    </Card>
  )
}

function AIInsightsPanel({
  repos,
  compareData,
  isLoading,
  error,
  onRetry,
}: {
  repos: [RepoDetailResponse, RepoDetailResponse] | null
  compareData: CompareResponse | null
  isLoading: boolean
  error: string | null
  onRetry: () => void
}) {
  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-2">
          <Sparkles className="size-5 text-primary" />
          <h3 className="font-semibold text-foreground">AI comparison breakdown</h3>
        </div>
        <div className="relative overflow-hidden">
          <div className="grid gap-6 md:grid-cols-2">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="space-y-4">
                <Skeleton className="h-5 w-1/2" />
                <div className="rounded-lg border border-border p-4">
                  <Skeleton className="mb-3 h-4 w-24" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-4/5" />
                  </div>
                </div>
                <div className="rounded-lg border border-border p-4">
                  <Skeleton className="mb-3 h-4 w-24" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-5/6" />
                  </div>
                </div>
                <div className="rounded-lg border border-border p-4">
                  <Skeleton className="mb-3 h-4 w-20" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-lg border border-border p-4">
            <Skeleton className="mb-3 h-4 w-20" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-4/5" />
          </div>
        </div>
      </Card>
    )
  }

  if (error || !compareData) {
    return (
      <Card className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="size-5 text-primary" />
          <h3 className="font-semibold text-foreground">AI comparison breakdown</h3>
        </div>
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4">
          <p className="font-medium text-foreground">AI comparison unavailable right now</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Showing health signals only — try refreshing for AI insights
          </p>
          <Button size="sm" variant="outline" onClick={onRetry} className="mt-3">
            Retry
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <div className="mb-6 flex items-center gap-2">
        <Sparkles className="size-5 text-primary" />
        <h3 className="font-semibold text-foreground">AI comparison breakdown</h3>
      </div>

      <div className="mb-6 grid gap-6 md:grid-cols-2">
        {[
          { label: repos?.[0]?.full_name || "Repo A", data: compareData.repoA },
          { label: repos?.[1]?.full_name || "Repo B", data: compareData.repoB },
        ].map((repo) => (
          <div key={repo.label} className="space-y-4">
            <h4 className="border-b border-border pb-2 font-medium text-foreground">{repo.label}</h4>

            <div className="rounded-lg border border-accent bg-accent/50 p-4">
              <h5 className="mb-2 text-sm font-medium text-accent-foreground">Strengths</h5>
              <ul className="space-y-1.5">
                {repo.data.pros.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-foreground">
                    <span className="mt-1 text-primary">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
              <h5 className="mb-2 text-sm font-medium text-amber-800 dark:text-amber-200">Weaknesses</h5>
              <ul className="space-y-1.5">
                {repo.data.cons.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-foreground">
                    <span className="mt-1 text-amber-600 dark:text-amber-400">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-border bg-muted p-4">
              <h5 className="mb-2 text-sm font-medium text-muted-foreground">Best for</h5>
              <p className="text-sm text-foreground">{repo.data.bestFor}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-border border-l-4 border-l-primary bg-card p-4">
        <h5 className="mb-2 text-sm font-medium text-primary">Verdict</h5>
        <p className="text-sm text-foreground">{compareData.verdict}</p>
      </div>
    </Card>
  )
}

function SwapControl({ a, b, onSwapFirst, onSwapSecond }: { a: string; b: string; onSwapFirst: () => void; onSwapSecond: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 text-sm text-muted-foreground sm:flex-row">
      <span>Not the right comparison? Swap a repo →</span>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" className="text-xs" onClick={onSwapFirst} aria-label={`Swap ${a} with another repository`}>
          {a}
        </Button>
        <Button variant="outline" size="sm" className="text-xs" onClick={onSwapSecond} aria-label={`Swap ${b} with another repository`}>
          {b}
        </Button>
      </div>
    </div>
  )
}

export default function ComparePage() {
  const params = useParams<{ a: string; b: string }>()
  const router = useRouter()
  const { slotA, slotB, removeFromSlot } = useCompare()
  const [repoA, setRepoA] = useState<RepoDetailResponse | null>(null)
  const [repoB, setRepoB] = useState<RepoDetailResponse | null>(null)
  const [healthA, setHealthA] = useState<RepoHealthSignals | null>(null)
  const [healthB, setHealthB] = useState<RepoHealthSignals | null>(null)
  const [compareData, setCompareData] = useState<CompareResponse | null>(null)
  const [repoError, setRepoError] = useState<string | null>(null)
  const [healthError, setHealthError] = useState<string | null>(null)
  const [compareError, setCompareError] = useState<string | null>(null)
  const [reposLoading, setReposLoading] = useState(true)
  const [healthLoading, setHealthLoading] = useState(true)
  const [compareLoading, setCompareLoading] = useState(true)

  const left = splitFullName(params.a)
  const right = splitFullName(params.b)
  const selectedCount = [slotA, slotB].filter(Boolean).length

  const loadRepos = useCallback(async () => {
    setReposLoading(true)
    setRepoError(null)

    if (!left.owner || !left.name || !right.owner || !right.name) {
      toast.error("Invalid comparison URL")
      router.push("/")
      return
    }

    try {
      const [leftResult, rightResult] = await Promise.allSettled([
        fetchJson<RepoDetailResponse>(`/api/repo/${left.owner}/${left.name}`),
        fetchJson<RepoDetailResponse>(`/api/repo/${right.owner}/${right.name}`),
      ])

      if (leftResult.status === "rejected") {
        const message = leftResult.reason instanceof Error ? leftResult.reason.message : String(leftResult.reason)
        if (message.toLowerCase().includes("repository not found")) {
          toast.error(`Repository ${left.owner}/${left.name} not found`)
          router.push("/")
          return
        }
        throw leftResult.reason
      }

      if (rightResult.status === "rejected") {
        const message = rightResult.reason instanceof Error ? rightResult.reason.message : String(rightResult.reason)
        if (message.toLowerCase().includes("repository not found")) {
          toast.error(`Repository ${right.owner}/${right.name} not found`)
          router.push("/")
          return
        }
        throw rightResult.reason
      }

      setRepoA(leftResult.value)
      setRepoB(rightResult.value)
      setReposLoading(false)
    } catch (error) {
      setRepoError(error instanceof Error ? error.message : "Unable to load comparison repositories.")
      setReposLoading(false)
    }
  }, [left.name, left.owner, right.name, right.owner, router])

  const loadHealth = useCallback(async () => {
    setHealthLoading(true)
    setHealthError(null)

    if (!left.owner || !left.name || !right.owner || !right.name) {
      return
    }

    try {
      const [leftHealth, rightHealth] = await Promise.all([
        fetchJson<RepoHealthSignals>(`/api/repo/${left.owner}/${left.name}/health`),
        fetchJson<RepoHealthSignals>(`/api/repo/${right.owner}/${right.name}/health`),
      ])
      setHealthA(leftHealth)
      setHealthB(rightHealth)
      setHealthLoading(false)
    } catch (error) {
      setHealthError(error instanceof Error ? error.message : "Unable to load health signals.")
      setHealthLoading(false)
    }
  }, [left.name, left.owner, right.name, right.owner])

  const loadCompare = useCallback(async (leftRepo: RepoDetailResponse, rightRepo: RepoDetailResponse) => {
    setCompareLoading(true)
    setCompareError(null)

    const payload = {
      repoA: {
        name: leftRepo.full_name,
        description: leftRepo.description || "",
        topics: leftRepo.topics || [],
        stars: leftRepo.healthSignals.stars,
        forks: leftRepo.healthSignals.forks,
        openIssues: leftRepo.healthSignals.openIssues,
        language: leftRepo.healthSignals.language || "",
        license: leftRepo.healthSignals.license,
        lastPush: leftRepo.healthSignals.lastPush || "",
        commitFrequency: leftRepo.healthSignals.commitFrequency,
        readme: leftRepo.readme || "",
      },
      repoB: {
        name: rightRepo.full_name,
        description: rightRepo.description || "",
        topics: rightRepo.topics || [],
        stars: rightRepo.healthSignals.stars,
        forks: rightRepo.healthSignals.forks,
        openIssues: rightRepo.healthSignals.openIssues,
        language: rightRepo.healthSignals.language || "",
        license: rightRepo.healthSignals.license,
        lastPush: rightRepo.healthSignals.lastPush || "",
        commitFrequency: rightRepo.healthSignals.commitFrequency,
        readme: rightRepo.readme || "",
      },
    }

    try {
      const data = await fetchJson<CompareResponse>("/api/ai/compare", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })
      setCompareData(data)
      setCompareLoading(false)
    } catch (error) {
      setCompareData(null)
      setCompareError(error instanceof Error ? error.message : "AI comparison unavailable")
      setCompareLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRepos()
    loadHealth()
  }, [loadHealth, loadRepos])

  useEffect(() => {
    if (repoA && repoB) {
      loadCompare(repoA, repoB)
    }
  }, [loadCompare, repoA, repoB])

  const repos = useMemo(() => (repoA && repoB ? ([repoA, repoB] as [RepoDetailResponse, RepoDetailResponse]) : null), [repoA, repoB])

  if (repoError) {
    return (
      <div className="min-h-screen bg-background">
        <CompareNavbar />
        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <InlineFetchError message={repoError} onRetry={loadRepos} />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <CompareNavbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="mb-4 text-2xl font-semibold text-foreground">Comparing 2 repos</h1>
          <div className="flex items-center justify-center gap-3">
            <RepoPill
              name={decodeURIComponent(params.a)}
              onRemove={() => {
                if (slotA?.full_name === decodeURIComponent(params.a)) {
                  removeFromSlot("slotA")
                }
                if (slotB?.full_name === decodeURIComponent(params.a)) {
                  removeFromSlot("slotB")
                }
                router.push("/search")
              }}
            />
            <span className="font-medium text-muted-foreground">vs</span>
            <RepoPill
              name={decodeURIComponent(params.b)}
              onRemove={() => {
                if (slotA?.full_name === decodeURIComponent(params.b)) {
                  removeFromSlot("slotA")
                }
                if (slotB?.full_name === decodeURIComponent(params.b)) {
                  removeFromSlot("slotB")
                }
                router.push("/search")
              }}
            />
          </div>
        </div>

        <section className="mb-8">
          {healthError ? (
            <InlineFetchError message={healthError} onRetry={loadHealth} />
          ) : (
            <HealthSignalsTable repos={repos || ([{} as RepoDetailResponse, {} as RepoDetailResponse] as [RepoDetailResponse, RepoDetailResponse])} healthA={healthA} healthB={healthB} isLoading={reposLoading || healthLoading || !repos} />
          )}
        </section>

        <section className="mb-8">
          <AIInsightsPanel repos={repos} compareData={compareData} isLoading={reposLoading || compareLoading || !repos} error={compareError} onRetry={() => repoA && repoB && loadCompare(repoA, repoB)} />
        </section>

        <section className="py-4">
          <SwapControl
            a={decodeURIComponent(params.a)}
            b={decodeURIComponent(params.b)}
            onSwapFirst={() => router.push(`/compare/${encodeURIComponent(decodeURIComponent(params.a))}/${encodeURIComponent(decodeURIComponent(params.b))}`)}
            onSwapSecond={() => router.push(`/compare/${encodeURIComponent(decodeURIComponent(params.b))}/${encodeURIComponent(decodeURIComponent(params.a))}`)}
          />
        </section>
      </main>
    </div>
  )
}
