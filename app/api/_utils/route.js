import { NextResponse } from "next/server"
import { GitHubFetchError } from "@/lib/github"

export function mapRepoSummary(repo) {
  return {
    id: repo.id,
    name: repo.name,
    full_name: repo.full_name,
    owner: {
      login: repo.owner?.login ?? null,
    },
    description: repo.description,
    stargazers_count: repo.stargazers_count,
    forks_count: repo.forks_count,
    open_issues_count: repo.open_issues_count,
    language: repo.language,
    license: repo.license,
    pushed_at: repo.pushed_at,
    topics: repo.topics ?? [],
  }
}

export function createErrorResponse(error) {
  const status = error instanceof GitHubFetchError ? error.status : 500
  const message = error instanceof GitHubFetchError ? error.githubMessage : error.message

  if (status === 404) {
    return NextResponse.json({ error: "Repository not found", message }, { status: 404 })
  }

  if (status === 403 || status === 429) {
    return NextResponse.json({ error: "Rate limit exceeded", message }, { status: 429 })
  }

  if (status === 504) {
    return NextResponse.json({ error: "Request timed out", message }, { status: 504 })
  }

  return NextResponse.json(
    { error: "GitHub request failed", message: message || "Unknown error" },
    { status }
  )
}
