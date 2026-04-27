"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { HeroSection } from "@/components/hero-section"
import { TopicTags } from "@/components/topic-tags"
import { FeaturedComparisons } from "@/components/featured-comparisons"
import { RepoGrid } from "@/components/repo-grid"
import { CompareBar } from "@/components/compare-bar"
import { Navbar } from "@/components/navbar"
import { InlineFetchError } from "@/components/inline-fetch-error"
import { Skeleton } from "@/components/ui/skeleton"
import { useCompare } from "@/context/CompareContext"
import {
  buildCompareHref,
  fetchAiSummary,
  fetchJson,
  getLanguageColor,
  mapSummaryToCompareRepo,
  slugifyTopic,
  type RepoSummary,
} from "@/lib/repo-client"
import { type Repo } from "@/components/repo-card"

function mapHomeRepo(repo: RepoSummary, summaryState?: { summary?: string | null; isLoading?: boolean }): Repo {
  return {
    id: String(repo.id),
    name: repo.name,
    owner: repo.owner?.login || "",
    description: repo.description || "No description available",
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    language: repo.language || "Unknown",
    languageColor: getLanguageColor(repo.language),
    fullName: repo.full_name,
    aiSummary: summaryState?.summary ?? null,
    isSummaryLoading: summaryState?.isLoading ?? false,
  }
}

function RepoGridSkeleton() {
  return (
    <section className="py-8 pb-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Skeleton className="mb-6 h-6 w-48" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="rounded-lg border border-border p-5">
              <Skeleton className="mb-2 h-5 w-2/3" />
              <Skeleton className="mb-4 h-4 w-1/2" />
              <Skeleton className="mb-4 h-4 w-4/5" />
              <div className="flex gap-3">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function HomePage() {
  const router = useRouter()
  const { slotA, slotB, addToSlot, removeFromSlot, isHydrated } = useCompare()
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTopic, setActiveTopic] = useState("React")
  const [repos, setRepos] = useState<RepoSummary[]>([])
  const [summaryMap, setSummaryMap] = useState<Record<string, { summary?: string | null; isLoading?: boolean }>>({})
  const [isLoadingRepos, setIsLoadingRepos] = useState(true)
  const [reposError, setReposError] = useState<string | null>(null)
  const requestRef = useRef(0)

  const selectedRepos = useMemo(() => [slotA, slotB].filter(Boolean) as NonNullable<typeof slotA>[], [slotA, slotB])

  const handleToggleCompare = useCallback(
    (repoCard: Repo) => {
      const full_name = repoCard.fullName || `${repoCard.owner}/${repoCard.name}`

      if (slotA?.full_name === full_name) {
        removeFromSlot("slotA")
        return
      }

      if (slotB?.full_name === full_name) {
        removeFromSlot("slotB")
        return
      }

      addToSlot({
        ...mapSummaryToCompareRepo(
          repos.find((repo) => repo.full_name === full_name) || {
            id: Number(repoCard.id),
            name: repoCard.name,
            full_name,
            owner: { login: repoCard.owner },
            description: repoCard.description,
            stargazers_count: repoCard.stars,
            forks_count: repoCard.forks,
            open_issues_count: 0,
            language: repoCard.language,
            license: null,
            pushed_at: "",
            topics: [],
          }
        ),
        aiSummary: summaryMap[full_name]?.summary ?? null,
      })
    },
    [addToSlot, removeFromSlot, repos, slotA, slotB, summaryMap]
  )

  const loadTopic = useCallback(async (topic: string) => {
    const requestId = ++requestRef.current
    setIsLoadingRepos(true)
    setReposError(null)

    try {
      const data = await fetchJson<RepoSummary[]>(`/api/topics/${slugifyTopic(topic)}`)
      if (requestRef.current !== requestId) {
        return
      }

      setRepos(data)
      const loadingEntries = Object.fromEntries(
        data.map((repo) => [repo.full_name, { summary: null, isLoading: true }])
      )
      setSummaryMap(loadingEntries)
      setIsLoadingRepos(false)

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
            [repo.full_name]: {
              summary,
              isLoading: false,
            },
          }))
        } catch {
          if (requestRef.current !== requestId) {
            return
          }

          setSummaryMap((current) => ({
            ...current,
            [repo.full_name]: {
              summary: null,
              isLoading: false,
            },
          }))
        }
      })
    } catch (error) {
      if (requestRef.current !== requestId) {
        return
      }

      setReposError(error instanceof Error ? error.message : "Unable to load repositories.")
      setIsLoadingRepos(false)
    }
  }, [])

  useEffect(() => {
    loadTopic(activeTopic)
  }, [activeTopic, loadTopic])

  const handleSearch = useCallback(() => {
    const query = searchQuery.trim()
    if (!query) {
      return
    }

    router.push(`/search?q=${encodeURIComponent(query)}`)
  }, [router, searchQuery])

  const compareHref = buildCompareHref(slotA, slotB)
  const displayRepos = repos.map((repo) => mapHomeRepo(repo, summaryMap[repo.full_name]))

  return (
    <main className="min-h-screen pb-8">
      <Navbar selectedCount={selectedRepos.length} />
      <HeroSection
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearch={handleSearch}
        onQuickSearch={(topic) => router.push(`/search?q=${encodeURIComponent(topic)}`)}
      />
      <TopicTags activeTopic={activeTopic} onTopicChange={setActiveTopic} />
      <FeaturedComparisons />

      {reposError ? (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 pb-32">
          <InlineFetchError message={reposError} onRetry={() => loadTopic(activeTopic)} />
        </div>
      ) : isLoadingRepos ? (
        <RepoGridSkeleton />
      ) : (
        <RepoGrid
          repos={displayRepos}
          selectedRepos={selectedRepos.map((repo) => ({
            id: repo.id,
            name: repo.name,
            owner: repo.owner,
            description: repo.description,
            stars: repo.stars,
            forks: repo.forks,
            language: repo.language,
            languageColor: getLanguageColor(repo.language),
            fullName: repo.full_name,
          }))}
          onToggleSelect={handleToggleCompare}
          activeTopic={activeTopic}
        />
      )}

      {isHydrated && (
        <CompareBar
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
    </main>
  )
}
