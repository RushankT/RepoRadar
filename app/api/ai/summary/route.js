import { NextResponse } from "next/server"
import groq, { DEFAULT_GROQ_MODEL } from "@/lib/groq"

const SUMMARY_CACHE = new Map()
const GROQ_TIMEOUT_MS = 5000
const README_MAX_CHARS = 2000

function safeSummaryResponse(summary = null) {
  return NextResponse.json({ summary })
}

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

async function createSummary({ repoName, description, topics, readme }) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS)

  try {
    const truncatedReadme = normalizeText(readme).slice(0, README_MAX_CHARS)
    const response = await groq.chat.completions.create(
      {
        model: DEFAULT_GROQ_MODEL,
        messages: [
          {
            role: "system",
            content:
              "You are a technical assistant that writes concise, accurate one-sentence summaries of open source GitHub repositories. Always respond with only the summary sentence, no preamble, no punctuation at the end, no quotes.",
          },
          {
            role: "user",
            content: `Summarise this repository in 25 words or fewer.\n\nName: ${normalizeText(repoName)}\nDescription: ${normalizeText(description)}\nTopics: ${normalizeTopics(topics).join(", ")}\nREADME excerpt:\n${truncatedReadme}`,
          },
        ],
      },
      {
        signal: controller.signal,
      }
    )

    return response.choices?.[0]?.message?.content?.trim() || null
  } finally {
    clearTimeout(timeoutId)
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}))
    const repoName = normalizeText(body?.repoName)

    if (!repoName) {
      return safeSummaryResponse()
    }

    const cachedSummary = SUMMARY_CACHE.get(repoName)
    if (cachedSummary) {
      return safeSummaryResponse(cachedSummary)
    }

    if (!process.env.GROQ_API_KEY) {
      return safeSummaryResponse()
    }

    const summary = await createSummary(body).catch(() => null)

    if (summary) {
      SUMMARY_CACHE.set(repoName, summary)
    }

    return safeSummaryResponse(summary)
  } catch {
    return safeSummaryResponse()
  }
}
