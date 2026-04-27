"use client"

import { RepoCard, type Repo } from "@/components/repo-card"

interface RepoGridProps {
  repos: Repo[]
  selectedRepos: Repo[]
  onToggleSelect: (repo: Repo) => void
  activeTopic: string
}

export function RepoGrid({ repos, selectedRepos, onToggleSelect, activeTopic }: RepoGridProps) {
  const selectedIds = new Set(selectedRepos.map((r) => r.id))
  const canSelect = selectedRepos.length < 2

  return (
    <section className="py-8 pb-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-lg font-semibold text-foreground mb-6">
          Trending in {activeTopic}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {repos.map((repo) => (
            <RepoCard
              key={repo.id}
              repo={repo}
              isSelected={selectedIds.has(repo.id)}
              onToggleSelect={onToggleSelect}
              canSelect={canSelect}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
