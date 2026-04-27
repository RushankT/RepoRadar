import { Metadata } from "next"
import ComparePage from "./compare-client"

export async function generateMetadata({ params }: { params: Promise<{ a: string; b: string }> }): Promise<Metadata> {
  const { a, b } = await params
  const repoA = decodeURIComponent(a)
  const repoB = decodeURIComponent(b)
  const title = `Compare ${repoA} vs ${repoB} — Repo Radar`
  
  return {
    title,
    openGraph: { title }
  }
}

export default function Page() {
  return <ComparePage />
}
