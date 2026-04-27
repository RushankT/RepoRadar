import { NextResponse } from "next/server"
import groq, { DEFAULT_GROQ_MODEL } from "@/lib/groq"

const GROQ_TIMEOUT_MS = 5000
const MAX_RESULTS = 5

function normalizeText(value) {
  if (typeof value !== "string") {
    return ""
  }

  return value.trim()
}

function normalizeTopics(value) {
  if (!Array.isArray(value)) {
    return []
  }

  return value
    .filter((topic) => typeof topic === "string")
    .map((topic) => topic.trim())
    .filter(Boolean)
}

function normalizeSuggestion(item) {
  return {
    owner: normalizeText(item?.owner),
    name: normalizeText(item?.name),
    reason: normalizeText(item?.reason),
  }
}

function buildPrompt({ repoName, description, topics, language }) {
  return `Given this GitHub repository, suggest up to 5 similar or alternative repositories a developer should know about.
Return a JSON array of objects with this exact schema:
[{ owner: string, name: string, reason: string }]
owner and name must be real GitHub repository owner and repo name (e.g. owner: 'facebook', name: 'react'). reason is one short sentence explaining the similarity.

Repository: ${normalizeText(repoName)}
Description: ${normalizeText(description)}
Topics: ${normalizeTopics(topics).join(", ")}
Language: ${normalizeText(language)}`
}

async function requestSimilarRepos(payload) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS)

  try {
    const response = await groq.chat.completions.create(
      {
        model: DEFAULT_GROQ_MODEL,
        messages: [
          {
            role: "system",
            content:
              "You are a technical assistant that recommends similar open source GitHub repositories. Always respond with only valid JSON. No preamble, no markdown.",
          },
          {
            role: "user",
            content: buildPrompt(payload),
          },
        ],
      },
      {
        signal: controller.signal,
      }
    )

    return response.choices?.[0]?.message?.content?.trim() || "[]"
  } finally {
    clearTimeout(timeoutId)
  }
}

async function resolveSuggestedRepo(origin, suggestion) {
  if (!suggestion.owner || !suggestion.name) {
    return null
  }

  try {
    const response = await fetch(
      `${origin}/api/repo/${encodeURIComponent(suggestion.owner)}/${encodeURIComponent(suggestion.name)}`,
      {
        cache: "no-store",
      }
    )

    if (!response.ok) {
      return null
    }

    const repo = await response.json()
    return {
      ...repo,
      aiReason: suggestion.reason,
    }
  } catch {
    return null
  }
}

export async function POST(request) {
  const body = await request.json().catch(() => ({}))
  const payload = {
    repoName: normalizeText(body?.repoName),
    description: normalizeText(body?.description),
    topics: normalizeTopics(body?.topics),
    language: normalizeText(body?.language),
  }

  if (!payload.repoName || !process.env.GROQ_API_KEY) {
    return NextResponse.json({ similar: [] })
  }

  let content = "[]"

  try {
    content = await requestSimilarRepos(payload)
  } catch {
    return NextResponse.json({ similar: [] })
  }

  let suggestions

  try {
    const parsed = JSON.parse(content)
    suggestions = Array.isArray(parsed)
      ? parsed.map(normalizeSuggestion).filter((item) => item.owner && item.name).slice(0, MAX_RESULTS)
      : []
  } catch {
    return NextResponse.json({ similar: [] })
  }

  const origin = new URL(request.url).origin
  const resolved = await Promise.all(suggestions.map((suggestion) => resolveSuggestedRepo(origin, suggestion)))

  return NextResponse.json({
    similar: resolved.filter(Boolean).slice(0, MAX_RESULTS),
  })
}
