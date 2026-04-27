import { NextResponse } from "next/server"
import groq, { DEFAULT_GROQ_MODEL } from "@/lib/groq"

const GROQ_TIMEOUT_MS = 5000
const README_MAX_CHARS = 1500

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

function normalizeRepo(repo) {
  return {
    name: normalizeText(repo?.name),
    description: normalizeText(repo?.description),
    topics: normalizeTopics(repo?.topics),
    stars: repo?.stars ?? "",
    forks: repo?.forks ?? "",
    openIssues: repo?.openIssues ?? "",
    language: normalizeText(repo?.language),
    license: normalizeText(repo?.license),
    lastPush: normalizeText(repo?.lastPush),
    commitFrequency: repo?.commitFrequency ?? "",
    readme: normalizeText(repo?.readme).slice(0, README_MAX_CHARS),
  }
}

function buildPrompt(repoA, repoB) {
  return `Compare these two GitHub repositories and return a JSON object with this exact schema:
{
  repoA: { pros: [string, string, string], cons: [string, string, string], bestFor: string },
  repoB: { pros: [string, string, string], cons: [string, string, string], bestFor: string },
  verdict: string
}
pros and cons must each have exactly 3 items. bestFor is one sentence. verdict is one sentence recommending one repo over the other and why.

Repo A: ${repoA.name}
Description: ${repoA.description}
Stars: ${repoA.stars} | Forks: ${repoA.forks} | Issues: ${repoA.openIssues}
Language: ${repoA.language} | License: ${repoA.license} | Last push: ${repoA.lastPush} | Commit frequency: ${repoA.commitFrequency}
Topics: ${repoA.topics.join(", ")}
README: ${repoA.readme}

Repo B: ${repoB.name}
Description: ${repoB.description}
Stars: ${repoB.stars} | Forks: ${repoB.forks} | Issues: ${repoB.openIssues}
Language: ${repoB.language} | License: ${repoB.license} | Last push: ${repoB.lastPush} | Commit frequency: ${repoB.commitFrequency}
Topics: ${repoB.topics.join(", ")}
README: ${repoB.readme}`
}

function parseComparisonContent(content) {
  const trimmed = normalizeText(content)
  const withoutFences = trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "")

  try {
    return JSON.parse(withoutFences)
  } catch {
    const firstBrace = withoutFences.indexOf("{")
    const lastBrace = withoutFences.lastIndexOf("}")

    if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
      throw new Error("No JSON object found in AI response")
    }

    return JSON.parse(withoutFences.slice(firstBrace, lastBrace + 1))
  }
}

async function createComparison(repoA, repoB) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS)

  try {
    const response = await groq.chat.completions.create(
      {
        model: DEFAULT_GROQ_MODEL,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are a technical assistant that helps developers choose between open source libraries. Always respond with only valid JSON matching the exact schema provided. No preamble, no markdown, no explanation.",
          },
          {
            role: "user",
            content: buildPrompt(repoA, repoB),
          },
        ],
      },
      {
        signal: controller.signal,
      }
    )

    return response.choices?.[0]?.message?.content?.trim() || ""
  } finally {
    clearTimeout(timeoutId)
  }
}

export async function POST(request) {
  const body = await request.json().catch(() => ({}))
  const repoA = normalizeRepo(body?.repoA)
  const repoB = normalizeRepo(body?.repoB)

  if (!repoA.name || !repoB.name || !process.env.GROQ_API_KEY) {
    return NextResponse.json({ error: "AI comparison unavailable" }, { status: 503 })
  }

  let content = ""

  try {
    content = await createComparison(repoA, repoB)
  } catch {
    return NextResponse.json({ error: "AI comparison unavailable" }, { status: 503 })
  }

  try {
    return NextResponse.json(parseComparisonContent(content))
  } catch {
    return NextResponse.json({ error: "AI response malformed" }, { status: 500 })
  }
}
