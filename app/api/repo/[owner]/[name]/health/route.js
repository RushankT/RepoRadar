export const revalidate = 300
import { NextResponse } from "next/server"
import { githubFetch } from "@/lib/github"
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

export async function GET(_request, { params }) {
  const { owner, name } = await params

  try {
    const [repo, commitActivity] = await Promise.all([
      githubFetch(`/repos/${owner}/${name}`),
      fetchCommitActivity(owner, name),
    ])

    return NextResponse.json(deriveHealthSignals(repo, commitActivity))
  } catch (error) {
    return createErrorResponse(error)
  }
}
