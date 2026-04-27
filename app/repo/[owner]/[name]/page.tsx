import { Metadata } from "next"
import RepoDetailPage from "./repo-client"

export async function generateMetadata({ params }: { params: Promise<{ owner: string; name: string }> }): Promise<Metadata> {
  const { owner, name } = await params
  const title = `${owner}/${name} — Repo Radar`
  
  return {
    title,
    openGraph: { title }
  }
}

export default function Page() {
  return <RepoDetailPage />
}
