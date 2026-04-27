const DEFAULT_TIMEOUT_MS = 5000

export class GitHubFetchError extends Error {
  constructor(message, options = {}) {
    super(message)
    this.name = "GitHubFetchError"
    this.status = options.status ?? 500
    this.githubMessage = options.githubMessage ?? message
    this.path = options.path
  }
}

function buildUrl(path) {
  const baseUrl = process.env.GITHUB_API_BASE || "https://api.github.com"
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl
  const normalizedPath = path.startsWith("/") ? path : `/${path}`

  return `${normalizedBase}${normalizedPath}`
}

async function parseErrorPayload(response) {
  const contentType = response.headers.get("content-type") || ""

  if (contentType.includes("application/json")) {
    const data = await response.json().catch(() => null)
    if (data?.message) {
      return data.message
    }
  }

  const text = await response.text().catch(() => "")
  return text || `GitHub API request failed with status ${response.status}`
}

export async function githubFetch(path, init = {}) {
  const { headers, parse = "json", ...fetchInit } = init
  const token = process.env.GITHUB_TOKEN

  if (!token) {
    throw new GitHubFetchError("Missing GITHUB_TOKEN environment variable", {
      status: 500,
      path,
    })
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS)

  try {
    const response = await fetch(buildUrl(path), {
      ...fetchInit,
      signal: controller.signal,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        ...headers,
      },
      cache: "no-store",
    })

    if (!response.ok) {
      const githubMessage = await parseErrorPayload(response)
      throw new GitHubFetchError(
        `GitHub API request failed for ${path} with status ${response.status}: ${githubMessage}`,
        {
          status: response.status,
          githubMessage,
          path,
        }
      )
    }

    if (response.status === 204) {
      return null
    }

    if (parse === "response") {
      return response
    }

    return response.json()
  } catch (error) {
    if (error.name === "AbortError") {
      throw new GitHubFetchError(`GitHub API request timed out for ${path} after ${DEFAULT_TIMEOUT_MS}ms`, {
        status: 504,
        githubMessage: "The request to GitHub timed out.",
        path,
      })
    }

    if (error instanceof GitHubFetchError) {
      throw error
    }

    throw new GitHubFetchError(`Unexpected GitHub API error for ${path}: ${error.message}`, {
      status: 500,
      githubMessage: error.message,
      path,
    })
  } finally {
    clearTimeout(timeoutId)
  }
}

export function decodeBase64Content(content = "") {
  return Buffer.from(content.replace(/\n/g, ""), "base64").toString("utf-8")
}
