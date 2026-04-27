import { Metadata } from "next"
import HomePage from "./home-client"

export const metadata: Metadata = {
  title: "Repo Radar — Find the right GitHub repo",
  description: "Search and compare GitHub repositories side by side with AI-powered insights.",
  openGraph: {
    title: "Repo Radar — Find the right GitHub repo",
    description: "Search and compare GitHub repositories side by side with AI-powered insights.",
  }
}

export default function Page() {
  return <HomePage />
}
