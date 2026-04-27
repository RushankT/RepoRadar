"use client"

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Search, X } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { SearchResultCard, type SearchRepo } from "@/components/search-result-card"
import { ComparisonSidebar } from "@/components/comparison-sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { useCompare } from "@/context/CompareContext"
import { cn } from "@/lib/utils"
import {
  buildCompareHref,
  fetchAiSummary,
  fetchJson,
  getLanguageColor,
  mapSummaryToCompareRepo,
  type RepoSummary,
} from "@/lib/repo-client"

const topicTags = [
  { id: "all", label: "All" },
  { id: "state-management", label: "State management" },
  { id: "react", label: "React" },
  { id: "typescript", label: "TypeScript" },
  { id: "hooks", label: "Hooks" },
  { id: "redux", label: "Redux" },
]

const SEARCH_SUGGESTIONS = [
  "react form library",
  "state management",
  "testing framework",
  "http client",
  "css framework",
  "authentication",
]

function mapSearchRepo(
  repo: RepoSummary,
  summaryState?: { summary?: string | null; isLoading?: boolean }
): SearchRepo & { topics: string[]; fullName: string } {
  return {
    id: String(repo.id),
    name: repo.name,
    owner: repo.owner?.login || "",
    description: repo.description || "No description available",
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    openIssues: repo.open_issues_count,
    language: repo.language || "Unknown",
    languageColor: getLanguageColor(repo.language),
    lastUpdated: repo.pushed_at || new Date().toISOString(),
    isLoading: summaryState?.isLoading ?? false,
    aiSummary: summaryState?.summary ?? null,
    fullName: repo.full_name,
    topics: repo.topics || [],
  }
}

function SearchResultsSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="rounded-lg border border-border p-5">
          <Skeleton className="mb-3 h-5 w-1/3" />
          <Skeleton className="mb-3 h-4 w-full" />
          <Skeleton className="mb-3 h-4 w-3/4" />
          <div className="flex gap-3">
            <Skeleton className="h-4 w-14" />
            <Skeleton className="h-4 w-14" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
      ))}
    </div>
  )
}

function SearchEmptyState({ onClear, onBrowse }: { onClear: () => void; onBrowse: () => void }) {
  return (
    <div className="flex min-h-[360px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/40 px-6 text-center">
      <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Search className="size-8" />
      </div>
      <h2 className="mb-2 text-2xl font-semibold text-foreground">No repositories found</h2>
      <p className="mb-6 max-w-md text-muted-foreground">
        Try a different keyword, or browse by topic on the home page
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="outline" onClick={onClear}>
          Clear search
        </Button>
        <Button onClick={onBrowse}>Browse topics</Button>
      </div>
    </div>
  )
}

function SearchPageFallback() {
  return (
    <main className="min-h-screen pb-8">
      <Navbar selectedCount={0} />
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="mb-4 rounded-full border border-border bg-card p-3">
          <Skeleton className="h-6 w-full rounded-full" />
        </div>
        <SearchResultsSkeleton />
      </div>
    </main>
  )
}

function SearchPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { slotA, slotB, addToSlot, removeFromSlot, isHydrated } = useCompare()
  const query = searchParams.get("q")?.trim() || ""
  const [searchQuery, setSearchQuery] = useState(query)
  const [activeTopic, setActiveTopic] = useState("all")
  const [results, setResults] = useState<RepoSummary[]>([])
  const [summaryMap, setSummaryMap] = useState<Record<string, { summary?: string | null; isLoading?: boolean }>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const requestRef = useRef(0)

  useEffect(() => {
    setSearchQuery(query)
  }, [query])

  const loadResults = useCallback(async (value: string) => {
    if (!value) {
      setResults([])
      setSummaryMap({})
      setError(null)
      return
    }

    const requestId = ++requestRef.current
    setIsLoading(true)
    setError(null)

    try {
      const data = await fetchJson<RepoSummary[]>(`/api/search?q=${encodeURIComponent(value)}`)
      if (requestRef.current !== requestId) {
        return
      }

      setResults(data)
      setSummaryMap(
        Object.fromEntries(data.map((repo) => [repo.full_name, { summary: null, isLoading: true }]))
      )
      setIsLoading(false)

      data.forEach(async (repo) => {
        try {
          const summary = await fetchAiSummary({
            repoName: repo.full_name,
            description: repo.description || "",
            topics: repo.topics || [],
            readme: "",
          })

          if (requestRef.current !== requestId) {
            return
          }

          setSummaryMap((current) => ({
            ...current,
            [repo.full_name]: { summary, isLoading: false },
          }))
        } catch {
          if (requestRef.current !== requestId) {
            return
          }

          setSummaryMap((current) => ({
            ...current,
            [repo.full_name]: { summary: null, isLoading: false },
          }))
        }
      })
    } catch (fetchError) {
      if (requestRef.current !== requestId) {
        return
      }

      setError(fetchError instanceof Error ? fetchError.message : "Unable to load search results.")
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadResults(query)
  }, [loadResults, query])

  const mappedResults = useMemo(
    () => results.map((repo) => mapSearchRepo(repo, summaryMap[repo.full_name])),
    [results, summaryMap]
  )

  const filteredResults = useMemo(() => {
    if (activeTopic === "all") {
      return mappedResults
    }

    return mappedResults.filter((repo) => {
      const haystack = [repo.language, ...(repo.topics || []), repo.description].join(" ").toLowerCase()
      return haystack.includes(activeTopic.toLowerCase())
    })
  }, [activeTopic, mappedResults])

  const selectedRepos = useMemo(() => [slotA, slotB].filter(Boolean) as NonNullable<typeof slotA>[], [slotA, slotB])

  const handleSearch = useCallback(() => {
    const nextQuery = searchQuery.trim()
    if (!nextQuery) {
      return
    }

    router.push(`/search?q=${encodeURIComponent(nextQuery)}`)
  }, [router, searchQuery])

  const handleToggleSelect = useCallback(
    (repo: SearchRepo & { fullName?: string }) => {
      const full_name = repo.fullName || `${repo.owner}/${repo.name}`

      if (slotA?.full_name === full_name) {
        removeFromSlot("slotA")
        return
      }

      if (slotB?.full_name === full_name) {
        removeFromSlot("slotB")
        return
      }

      const source = results.find((item) => item.full_name === full_name)
      if (source) {
        addToSlot({
          ...mapSummaryToCompareRepo(source),
          aiSummary: summaryMap[full_name]?.summary ?? null,
        })
      }
    },
    [addToSlot, removeFromSlot, results, slotA, slotB, summaryMap]
  )

  const compareHref = buildCompareHref(slotA, slotB)

  return (
    <main className="min-h-screen pb-8">
      <Navbar selectedCount={selectedRepos.length} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        <div className="relative mb-4">
          <div className="flex items-center overflow-hidden rounded-full border border-border bg-card shadow-sm">
            <div className="flex flex-1 items-center px-5 py-3">
              <Search className="mr-3 size-5 flex-shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    handleSearch()
                  } else if (event.key === "Escape") {
                    setShowSuggestions(false)
                  }
                }}
                onFocus={() => {
                  if (!searchQuery) {
                    setShowSuggestions(true)
                  }
                }}
                onBlur={() => {
                  // Delay hiding to allow click on suggestions
                  setTimeout(() => setShowSuggestions(false), 150)
                }}
                placeholder="Search repositories..."
                aria-label="Search repositories"
                className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="mr-2 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X className="size-5" />
                </button>
              )}
            </div>
            <Button onClick={handleSearch} className="mr-1.5 h-auto rounded-full bg-primary px-6 py-3 text-primary-foreground hover:bg-primary/90">
              <Search className="size-5" />
            </Button>
          </div>

          {showSuggestions && !searchQuery && (
            <div className="absolute top-full z-10 mt-2 w-full rounded-lg border border-border bg-card p-4 shadow-lg">
              <p className="mb-3 text-sm text-muted-foreground">Suggested searches</p>
              <div className="space-y-2">
                {SEARCH_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => {
                      setSearchQuery(suggestion)
                      setShowSuggestions(false)
                      router.push(`/search?q=${encodeURIComponent(suggestion)}`)
                    }}
                    className="w-full rounded-md px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {error ? (
          <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-foreground">Search failed — GitHub may be unavailable</p>
              <Button size="sm" variant="outline" onClick={() => loadResults(query)}>
                Retry
              </Button>
            </div>
          </div>
        ) : null}

        <p className="mb-4 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{filteredResults.length} results</span>
          {query ? ` for ${query}` : " ready to explore"}
        </p>

        <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {topicTags.map((tag) => (
            <Badge
              key={tag.id}
              variant="outline"
              onClick={() => setActiveTopic(tag.id)}
              className={cn(
                "cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 transition-colors",
                activeTopic === tag.id
                  ? "border-primary bg-accent text-accent-foreground"
                  : "bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
              )}
            >
              {tag.label}
            </Badge>
          ))}
        </div>

        <div className="flex gap-6">
          <div className="flex-1 min-w-0 space-y-4 pb-8">
            {isLoading ? (
              <SearchResultsSkeleton />
            ) : !error && query && filteredResults.length === 0 ? (
              <SearchEmptyState
                onClear={() => {
                  setSearchQuery("")
                  router.push("/search")
                }}
                onBrowse={() => router.push("/")}
              />
            ) : filteredResults.length ? (
              filteredResults.map((repo) => (
                <SearchResultCard
                  key={repo.id}
                  repo={repo}
                  isSelected={selectedRepos.some((item) => item.full_name === repo.fullName)}
                  onToggleSelect={handleToggleSelect}
                  canSelect={selectedRepos.length < 2}
                />
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-card/40 px-6 py-10 text-center text-muted-foreground">
                Search for a repository to get started.
              </div>
            )}
          </div>

          <div className="hidden w-80 flex-shrink-0 lg:block">
            {isHydrated && (
              <ComparisonSidebar
                selectedRepos={selectedRepos}
                onRemoveRepo={(repo) => {
                  if (slotA?.full_name === repo.full_name) {
                    removeFromSlot("slotA")
                  } else if (slotB?.full_name === repo.full_name) {
                    removeFromSlot("slotB")
                  }
                }}
                onCompare={() => {
                  if (compareHref) {
                    router.push(compareHref)
                  }
                }}
              />
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchPageFallback />}>
      <SearchPageContent />
    </Suspense>
  )
}
