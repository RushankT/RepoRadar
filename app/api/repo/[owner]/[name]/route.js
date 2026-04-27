export const revalidate = 300
import { NextResponse } from "next/server"
import { decodeBase64Content, githubFetch, GitHubFetchError } from "@/lib/github"
import { deriveHealthSignals } from "@/lib/health"
import { createErrorResponse } from "@/app/api/_utils/route"

async function fetchCommitActivity(owner, name) {
  const response = await githubFetch(`/repos/${owner}/${name}/stats/commit_activity`, {
    parse: "response",
  })

  if (response.status === 202) {
    return null
  }

  return response.json()
}

async function fetchReadme(owner, name) {
  try {
    const readme = await githubFetch(`/repos/${owner}/${name}/readme`)
    return decodeBase64Content(readme.content)
  } catch (error) {
    if (error instanceof GitHubFetchError && error.status === 404) {
      return null
    }

    throw error
  }
}

export async function GET(_request, { params }) {
  const { owner, name } = await params

  try {
    const [repo, readme, commitActivity] = await Promise.all([
      githubFetch(`/repos/${owner}/${name}`),
      fetchReadme(owner, name),
      fetchCommitActivity(owner, name),
    ])

    return NextResponse.json({
      ...repo,
      readme,
      healthSignals: deriveHealthSignals(repo, commitActivity),
    })
  } catch (error) {
    return createErrorResponse(error)
  }
}
