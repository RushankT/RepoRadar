import { Metadata } from "next"
import SearchPage from "./search-client"

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ q?: string }> }): Promise<Metadata> {
  const { q } = await searchParams
  const title = q ? `Search results for ${q} — Repo Radar` : "Search — Repo Radar"
  
  return {
    title,
    openGraph: { title }
  }
}

export default function Page() {
  return <SearchPage />
}
