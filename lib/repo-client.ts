export type RepoSummary = {
  id: number
  name: string
  full_name: string
  owner: { login: string | null }
  description: string | null
  stargazers_count: number
  forks_count: number
  open_issues_count: number
  language: string | null
  license: { spdx_id?: string | null } | null
  pushed_at: string | null
  topics: string[]
}

export type RepoHealthSignals = {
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

export type RepoDetail = {
  id: number
  name: string
  full_name: string
  description: string | null
  owner: { login: string | null }
  topics: string[]
  readme: string | null
  healthSignals: RepoHealthSignals
}

export type CompareRepo = {
  id: string
  full_name: string
  name: string
  owner: string
  description: string
  stars: number
  forks: number
  openIssues: number
  language: string
  license: string
  lastPush: string
  commitFrequency: number | null
  readme: string
  topics: string[]
  aiSummary?: string | null
}

const CLIENT_FETCH_TIMEOUT_MS = 10000

export function getLanguageColor(language?: string | null) {
  const colors: Record<string, string> = {
    TypeScript: "#3178c6",
    JavaScript: "#f1e05a",
    Python: "#3572A5",
    Go: "#00ADD8",
    Rust: "#dea584",
    Java: "#b07219",
    C: "#555555",
    "C++": "#f34b7d",
    Ruby: "#701516",
    PHP: "#4F5D95",
    Swift: "#F05138",
    Kotlin: "#A97BFF",
    Zig: "#ec915c",
  }

  return colors[language || ""] || "#94a3b8"
}

export function buildRepoHref(fullName: string) {
  return `/repo/${fullName}`
}

export function buildCompareHref(repoA?: { full_name: string | null } | null, repoB?: { full_name: string | null } | null) {
  if (!repoA?.full_name || !repoB?.full_name) {
    return null
  }

  return `/compare/${encodeURIComponent(repoA.full_name)}/${encodeURIComponent(repoB.full_name)}`
}

export function splitFullName(fullName: string) {
  const decoded = decodeURIComponent(fullName)
  const parts = decoded.split("/")
  return {
    owner: parts[0] || "",
    name: parts[1] || "",
  }
}

export function slugifyTopic(topic: string) {
  return topic.toLowerCase().replace(/\s+/g, "-")
}

export async function fetchJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), CLIENT_FETCH_TIMEOUT_MS)

  let response: Response

  try {
    response = await fetch(input, {
      ...init,
      cache: "no-store",
      signal: controller.signal,
    })
  } catch (error) {
    clearTimeout(timeoutId)

    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Request timed out")
    }

    throw error
  }

  clearTimeout(timeoutId)

  const contentType = response.headers.get("content-type") || ""
  const data = contentType.includes("application/json") ? await response.json().catch(() => null) : null

  if (!response.ok) {
    const message =
      (data && typeof data === "object" && "message" in data && typeof data.message === "string" && data.message) ||
      (data && typeof data === "object" && "error" in data && typeof data.error === "string" && data.error) ||
      `Request failed with status ${response.status}`

    throw new Error(message)
  }

  return data as T
}

export async function fetchAiSummary(payload: {
  repoName: string
  description: string
  topics: string[]
  readme: string
}) {
  const data = await fetchJson<{ summary: string | null }>("/api/ai/summary", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  })

  return data.summary
}

export function mapSummaryToCompareRepo(repo: RepoSummary): CompareRepo {
  return {
    id: String(repo.id),
    full_name: repo.full_name,
    name: repo.name,
    owner: repo.owner?.login || "",
    description: repo.description || "",
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    openIssues: repo.open_issues_count,
    language: repo.language || "Unknown",
    license: repo.license?.spdx_id || "None",
    lastPush: repo.pushed_at || "",
    commitFrequency: null,
    readme: "",
    topics: repo.topics || [],
  }
}

export function mapDetailToCompareRepo(repo: RepoDetail): CompareRepo {
  return {
    id: String(repo.id),
    full_name: repo.full_name,
    name: repo.name,
    owner: repo.owner?.login || "",
    description: repo.description || "",
    stars: repo.healthSignals?.stars ?? 0,
    forks: repo.healthSignals?.forks ?? 0,
    openIssues: repo.healthSignals?.openIssues ?? 0,
    language: repo.healthSignals?.language || "Unknown",
    license: repo.healthSignals?.license || "None",
    lastPush: repo.healthSignals?.lastPush || "",
    commitFrequency: repo.healthSignals?.commitFrequency ?? null,
    readme: repo.readme || "",
    topics: repo.topics || [],
  }
}

export function formatCommitFrequency(value: number | null) {
  if (value == null) {
    return "Unavailable"
  }

  return `${value.toFixed(1)} / week`
}

export function formatLastUpdated(value?: string | null) {
  if (!value) {
    return "Unknown"
  }

  return value
}
