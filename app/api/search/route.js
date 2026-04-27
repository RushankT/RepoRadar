export const revalidate = 300
import { NextResponse } from "next/server"
import { githubFetch } from "@/lib/github"
import { createErrorResponse, mapRepoSummary } from "@/app/api/_utils/route"

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get("q")?.trim()

  if (!query) {
    return NextResponse.json({ error: "Missing search query", message: "The q parameter is required." }, { status: 400 })
  }

  try {
    const data = await githubFetch(
      `/search/repositories?q=${encodeURIComponent(query)}&sort=stars&per_page=20`
    )

    return NextResponse.json((data.items ?? []).map(mapRepoSummary))
  } catch (error) {
    return createErrorResponse(error)
  }
}
