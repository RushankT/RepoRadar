export const revalidate = 300
import { NextResponse } from "next/server"
import { decodeBase64Content, githubFetch, GitHubFetchError } from "@/lib/github"
import { createErrorResponse } from "@/app/api/_utils/route"

export async function GET(_request, { params }) {
  const { owner, name } = await params

  try {
    await githubFetch(`/repos/${owner}/${name}`)

    try {
      const readme = await githubFetch(`/repos/${owner}/${name}/readme`)
      return NextResponse.json({ readme: decodeBase64Content(readme.content) })
    } catch (error) {
      if (error instanceof GitHubFetchError && error.status === 404) {
        return NextResponse.json({ readme: null })
      }

      throw error
    }
  } catch (error) {
    return createErrorResponse(error)
  }
}
