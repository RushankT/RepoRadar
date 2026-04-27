"use client"

import { Search } from "lucide-react"
import { Button } from "@/components/ui/button"

interface HeroSectionProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  onSearch: () => void
  onQuickSearch: (topic: string) => void
}

export function HeroSection({
  searchQuery,
  onSearchChange,
  onSearch,
  onQuickSearch,
}: HeroSectionProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      onSearch()
    }
  }

  return (
    <section className="bg-card py-16 sm:py-20 border-b border-border">
      <div className="mx-auto max-w-3xl px-4 text-center">
        {/* Eyebrow */}
        <span className="inline-block text-xs font-medium uppercase tracking-wider text-primary mb-4">
          GitHub repo intelligence
        </span>

        {/* Heading */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-foreground mb-4 text-balance">
          Find the right repo, not just any repo
        </h1>

        {/* Subtext */}
        <p className="text-muted-foreground text-base sm:text-lg mb-8 max-w-xl mx-auto text-pretty">
          Search GitHub repositories and compare them side by side with AI-powered insights.
        </p>

        {/* Search bar */}
        <div className="relative max-w-[560px] mx-auto mb-4">
          <div className="flex items-center rounded-full border border-border bg-background shadow-sm overflow-hidden transition-shadow focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary">
            <div className="pl-4 text-muted-foreground">
              <Search className="size-5" />
            </div>
            <input
              type="text"
              placeholder="Search by name, URL, or topic"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-label="Search repositories"
              className="flex-1 px-4 py-3.5 text-foreground bg-transparent outline-none placeholder:text-muted-foreground text-sm sm:text-base"
            />
            <Button
              onClick={onSearch}
              className="m-1.5 rounded-full px-6"
            >
              Search
            </Button>
          </div>
        </div>

        {/* Hint text */}
        <p className="text-sm text-muted-foreground">
          Try:{" "}
          <button
            onClick={() => onQuickSearch("state management")}
            className="text-primary hover:underline"
          >
            state management
          </button>
          {" · "}
          <button
            onClick={() => onQuickSearch("testing framework")}
            className="text-primary hover:underline"
          >
            testing framework
          </button>
          {" · "}
          <button
            onClick={() => onQuickSearch("http client")}
            className="text-primary hover:underline"
          >
            http client
          </button>
        </p>
      </div>
    </section>
  )
}
