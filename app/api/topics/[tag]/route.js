export const revalidate = 300
import { NextResponse } from "next/server"
import { githubFetch } from "@/lib/github"
import { createErrorResponse, mapRepoSummary } from "@/app/api/_utils/route"

export async function GET(_request, { params }) {
  try {
    const { tag } = await params
    const data = await githubFetch(
      `/search/repositories?q=${encodeURIComponent(`topic:${tag}`)}&sort=stars&per_page=8`
    )

    return NextResponse.json((data.items ?? []).map(mapRepoSummary))
  } catch (error) {
    return createErrorResponse(error)
  }
}
