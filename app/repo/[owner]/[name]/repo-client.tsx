"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  Star,
  GitFork,
  CircleAlert,
  GitCommit,
  Plus,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
} from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { InlineFetchError } from "@/components/inline-fetch-error"
import { useCompare } from "@/context/CompareContext"
import { fetchAiSummary, fetchJson, getLanguageColor, mapDetailToCompareRepo } from "@/lib/repo-client"

type RepoDetailResponse = {
  id: number
  name: string
  full_name: string
  owner: { login: string | null }
  description: string | null
  topics: string[]
  readme: string | null
  healthSignals: {
    stars: number
    forks: number
    openIssues: number
    language: string | null
    license: string
    lastPush: string | null
    inactiveFlag: boolean
    highIssuesFlag: boolean
    commitFrequency: number | null
    activityUnavailable: boolean
  }
}

type SimilarRepo = RepoDetailResponse & { aiReason?: string }

function formatNumber(num: number): string {
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace(/\.0$/, "")}k`
  }

  return num.toString()
}

function formatCommitFrequency(value: number | null) {
  if (value == null) {
    return "Unavailable"
  }

  return `${value.toFixed(1)} / week`
}

function formatLastPush(value: string | null) {
  if (!value) {
    return "Unknown"
  }

  return new Date(value).toLocaleDateString()
}

function ReadmeSection({
  readme,
  showFullReadme,
  onToggle,
}: {
  readme: string | null
  showFullReadme: boolean
  onToggle: () => void
}) {
  if (!readme || !readme.trim()) {
    return (
      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">README</h2>
        <Card className="border-[0.5px] p-8">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <FileText className="size-5" />
            </div>
            <p className="text-muted-foreground">No README available for this repository</p>
          </div>
        </Card>
      </section>
    )
  }

  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold text-foreground">README</h2>
      <Card className="overflow-hidden border-[0.5px]">
        <div className={`p-6 prose prose-sm max-w-none dark:prose-invert ${!showFullReadme ? "relative max-h-[400px] overflow-hidden" : ""}`}>
          <div className="whitespace-pre-wrap font-mono text-sm">
            {readme.split("\n").map((line, index) => {
              if (line.startsWith("# ")) {
                return (
                  <h1 key={index} className="mb-4 mt-0 text-2xl font-bold">
                    {line.slice(2)}
                  </h1>
                )
              }

              if (line.startsWith("## ")) {
                return (
                  <h2 key={index} className="mb-3 mt-6 text-xl font-semibold">
                    {line.slice(3)}
                  </h2>
                )
              }

              if (line.startsWith("```")) {
                return null
              }

              if (line.trim() === "") {
                return <br key={index} />
              }

              return (
                <p key={index} className="my-1 font-sans">
                  {line}
                </p>
              )
            })}
          </div>
          {!showFullReadme && <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-card to-transparent" />}
        </div>
        <div className="border-t border-border bg-muted/30 p-4">
          <Button variant="ghost" onClick={onToggle} className="w-full gap-2 text-muted-foreground hover:text-foreground">
            {showFullReadme ? (
              <>
                <ChevronUp className="size-4" />
                Show less
              </>
            ) : (
              <>
                <ChevronDown className="size-4" />
                Show full README
              </>
            )}
          </Button>
        </div>
      </Card>
    </section>
  )
}

export default function RepoDetailPage() {
  const params = useParams<{ owner: string; name: string }>()
  const { slotA, slotB, addToSlot, removeFromSlot } = useCompare()
  const [repo, setRepo] = useState<RepoDetailResponse | null>(null)
  const [health, setHealth] = useState<RepoDetailResponse["healthSignals"] | null>(null)
  const [summary, setSummary] = useState<string | null>(null)
  const [similarRepos, setSimilarRepos] = useState<SimilarRepo[]>([])
  const [showFullReadme, setShowFullReadme] = useState(false)

  const [repoLoading, setRepoLoading] = useState(true)
  const [healthLoading, setHealthLoading] = useState(true)
  const [summaryLoading, setSummaryLoading] = useState(true)
  const [similarLoading, setSimilarLoading] = useState(true)

  const [repoError, setRepoError] = useState<string | null>(null)
  const [healthError, setHealthError] = useState<string | null>(null)

  const repoPath = `/api/repo/${params.owner}/${params.name}`
  const healthPath = `/api/repo/${params.owner}/${params.name}/health`

  const loadRepo = useCallback(async () => {
    setRepoLoading(true)
    setRepoError(null)

    try {
      const data = await fetchJson<RepoDetailResponse>(repoPath)
      setRepo(data)
      setRepoLoading(false)
    } catch (error) {
      setRepoError(error instanceof Error ? error.message : "Unable to load repository.")
      setRepoLoading(false)
    }
  }, [repoPath])

  const loadHealth = useCallback(async () => {
    setHealthLoading(true)
    setHealthError(null)

    try {
      const data = await fetchJson<RepoDetailResponse["healthSignals"]>(healthPath)
      setHealth(data)
      setHealthLoading(false)
    } catch (error) {
      setHealthError(error instanceof Error ? error.message : "Unable to load health signals.")
      setHealthLoading(false)
    }
  }, [healthPath])

  const loadSummary = useCallback(async (currentRepo: RepoDetailResponse) => {
    setSummaryLoading(true)

    try {
      const nextSummary = await fetchAiSummary({
        repoName: currentRepo.full_name,
        description: currentRepo.description || "",
        topics: currentRepo.topics || [],
        readme: currentRepo.readme || "",
      })
      setSummary(nextSummary)
      setSummaryLoading(false)
    } catch {
      setSummary(null)
      setSummaryLoading(false)
    }
  }, [])

  const loadSimilar = useCallback(async (currentRepo: RepoDetailResponse) => {
    setSimilarLoading(true)

    try {
      const data = await fetchJson<{ similar: SimilarRepo[] }>("/api/ai/similar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          repoName: currentRepo.full_name,
          description: currentRepo.description || "",
          topics: currentRepo.topics || [],
          language: currentRepo.healthSignals.language || "",
        }),
      })

      setSimilarRepos(data.similar || [])
      setSimilarLoading(false)
    } catch {
      setSimilarRepos([])
      setSimilarLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRepo()
    loadHealth()
  }, [loadHealth, loadRepo])

  useEffect(() => {
    if (!repo) {
      return
    }

    loadSummary(repo)
    loadSimilar(repo)
  }, [loadSimilar, loadSummary, repo])

  const selectedCount = [slotA, slotB].filter(Boolean).length
  const currentFullName = repo?.full_name
  const isAddedToCompare = currentFullName ? slotA?.full_name === currentFullName || slotB?.full_name === currentFullName : false

  const handleToggleCompare = () => {
    if (!repo) {
      return
    }

    if (slotA?.full_name === repo.full_name) {
      removeFromSlot("slotA")
      return
    }

    if (slotB?.full_name === repo.full_name) {
      removeFromSlot("slotB")
      return
    }

    addToSlot({
      ...mapDetailToCompareRepo(repo),
      aiSummary: summary,
    })
  }

  if (repoError) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar selectedCount={selectedCount} />
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <InlineFetchError message={repoError} onRetry={loadRepo} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar selectedCount={selectedCount} />

      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-5xl px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/search" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="size-4" />
            Search results
          </Link>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8">
          <header className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                {repoLoading || !repo ? (
                  <>
                    <Skeleton className="mb-2 h-8 w-56" />
                    <Skeleton className="h-4 w-24" />
                  </>
                ) : (
                  <>
                    <h1 className="text-3xl font-bold text-foreground">{repo.full_name}</h1>
                    <p className="mt-1 text-muted-foreground">{repo.owner.login}</p>
                  </>
                )}
              </div>
              <Button
                onClick={handleToggleCompare}
                disabled={!repo}
                aria-label={isAddedToCompare ? "Remove from compare" : "Add to compare"}
                className={
                  isAddedToCompare
                    ? "gap-2 bg-accent text-accent-foreground hover:bg-accent/80"
                    : "gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                }
              >
                {isAddedToCompare ? (
                  <>
                    <Check className="size-4" />
                    Added to compare
                  </>
                ) : (
                  <>
                    <Plus className="size-4" />
                    Add to compare
                  </>
                )}
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {repoLoading || !repo || !health ? (
                <>
                  <Skeleton className="h-8 w-24 rounded-full" />
                  <Skeleton className="h-8 w-20 rounded-full" />
                </>
              ) : (
                <>
                  <Badge variant="secondary" className="gap-1.5">
                    <span className="size-2.5 rounded-full" style={{ backgroundColor: getLanguageColor(health.language) }} />
                    {health.language || "Unknown"}
                  </Badge>
                  <Badge variant="secondary">{health.license}</Badge>
                </>
              )}
            </div>
          </header>

          <Card className="border-[0.5px] border-l-4 border-l-primary p-5">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">AI Summary</span>
              {summaryLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              ) : (
                <p className={`leading-relaxed ${summary || repo?.description ? "text-foreground" : "text-muted-foreground"}`}>
                  {summary || repo?.description || "No description available"}
                </p>
              )}
              <span className="text-xs text-muted-foreground">Generated from README and topic tags</span>
            </div>
          </Card>

          <section>
            {healthError ? (
              <InlineFetchError message={healthError} onRetry={loadHealth} />
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {[
                  { label: "Stars", icon: Star, value: health ? formatNumber(health.stars) : null },
                  { label: "Forks", icon: GitFork, value: health ? formatNumber(health.forks) : null },
                  { label: "Open Issues", icon: CircleAlert, value: health ? String(health.openIssues) : null },
                  { label: "Last Push", icon: null, value: health ? formatLastPush(health.lastPush) : null },
                  { label: "Commit Freq.", icon: GitCommit, value: health ? formatCommitFrequency(health.commitFrequency) : null },
                ].map((item) => (
                  <Card key={item.label} className="border-[0.5px] p-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs uppercase tracking-wider text-muted-foreground">{item.label}</span>
                      {healthLoading ? (
                        <Skeleton className="mt-1 h-6 w-20" />
                      ) : (
                        <div className="flex items-center gap-2">
                          {item.icon ? <item.icon className="size-4 text-muted-foreground" /> : <span className={`size-2 rounded-full ${health?.inactiveFlag ? "bg-amber-500" : "bg-green-500"}`} role={health?.inactiveFlag ? "status" : undefined} aria-label={health?.inactiveFlag ? "Repository is inactive" : "Repository is active"} />}
                          <span className="text-lg font-semibold text-foreground">{item.value}</span>
                          {item.label === "Open Issues" && health?.highIssuesFlag && (
                            <Badge variant="destructive" className="ml-auto text-xs" role="status" aria-label="High open issues warning">High</Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {repoLoading || !repo ? (
            <Card className="border-[0.5px] p-6">
              <Skeleton className="mb-4 h-6 w-32" />
              {Array.from({ length: 8 }).map((_, index) => (
                <Skeleton
                  key={index}
                  className={`mb-2 h-4 ${index % 3 === 0 ? "w-full" : index % 3 === 1 ? "w-5/6" : "w-4/5"}`}
                />
              ))}
            </Card>
          ) : (
            <ReadmeSection readme={repo.readme} showFullReadme={showFullReadme} onToggle={() => setShowFullReadme((value) => !value)} />
          )}

          {similarLoading ? (
            <section>
              <h2 className="mb-4 text-lg font-semibold text-foreground">Similar repos</h2>
              <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Card key={index} className="w-64 flex-shrink-0 border-[0.5px] p-4">
                    <Skeleton className="mb-3 h-5 w-3/4" />
                    <Skeleton className="mb-2 h-4 w-full" />
                    <Skeleton className="mb-4 h-4 w-2/3" />
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-4 w-14" />
                      <Skeleton className="h-8 w-24 rounded-full" />
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          ) : similarRepos.length > 0 ? (
            <section>
              <h2 className="mb-4 text-lg font-semibold text-foreground">Similar repos</h2>
              <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
                {similarRepos.map((similarRepo) => {
                  const selected = slotA?.full_name === similarRepo.full_name || slotB?.full_name === similarRepo.full_name

                  return (
                    <Card key={similarRepo.full_name} className="w-64 flex-shrink-0 border-[0.5px] p-4">
                      <div className="flex flex-col gap-3">
                        <div>
                          <Link href={`/repo/${similarRepo.full_name}`} className="font-semibold text-foreground hover:text-primary">
                            {similarRepo.full_name}
                          </Link>
                        </div>
                        <p className="min-h-[40px] line-clamp-2 text-sm text-muted-foreground">{similarRepo.aiReason || similarRepo.description}</p>
                        <div className="mt-auto flex items-center justify-between">
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Star className="size-4" />
                            <span>{formatNumber(similarRepo.healthSignals.stars)}</span>
                          </div>
                          <Button
                            size="sm"
                            aria-label={selected ? `Remove ${similarRepo.name} from compare` : `Add ${similarRepo.name} to compare`}
                            onClick={() =>
                              addToSlot({
                                ...mapDetailToCompareRepo(similarRepo),
                                aiSummary: null,
                              })
                            }
                            className={
                              selected
                                ? "gap-1.5 rounded-full bg-accent text-xs text-accent-foreground hover:bg-accent/80"
                                : "gap-1.5 rounded-full bg-primary text-xs text-primary-foreground hover:bg-primary/90"
                            }
                          >
                            {selected ? (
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
                })}
              </div>
            </section>
          ) : null}
        </div>
      </main>
    </div>
  )
}
