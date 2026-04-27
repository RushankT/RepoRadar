"use client"

import { cn } from "@/lib/utils"

const topics = [
  "React",
  "Vue",
  "TypeScript",
  "Testing",
  "CLI tools",
  "State management",
  "HTTP clients",
  "CSS frameworks",
  "Authentication",
  "Database",
  "GraphQL",
  "DevOps",
]

interface TopicTagsProps {
  activeTopic: string
  onTopicChange: (topic: string) => void
}

export function TopicTags({ activeTopic, onTopicChange }: TopicTagsProps) {
  return (
    <section className="py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-sm font-medium text-muted-foreground mb-4">
          Browse by topic
        </h2>
        <div className="flex flex-wrap gap-2">
          {topics.map((topic) => {
            const isActive = activeTopic === topic
            return (
              <button
                key={topic}
                onClick={() => onTopicChange(topic)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium transition-all border",
                  isActive
                    ? "bg-accent border-primary text-accent-foreground"
                    : "bg-card border-border text-foreground hover:border-primary/50 hover:bg-accent/50"
                )}
              >
                {topic}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
