"use client"

import { Radar, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

interface NavbarProps {
  selectedCount: number
}

export function Navbar({ selectedCount }: NavbarProps) {
  const { theme, setTheme } = useTheme()

  return (
    <nav className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center size-8 rounded-lg bg-primary text-primary-foreground">
              <Radar className="size-5" />
            </div>
            <span className="text-lg font-medium text-foreground">Repo Radar</span>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-4">
            {/* Comparison slots indicator */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>{selectedCount} / 2 selected</span>
              <div className="flex gap-1">
                <div
                  className={`size-2 rounded-full transition-colors ${
                    selectedCount >= 1 ? "bg-primary" : "bg-muted"
                  }`}
                />
                <div
                  className={`size-2 rounded-full transition-colors ${
                    selectedCount >= 2 ? "bg-primary" : "bg-muted"
                  }`}
                />
              </div>
            </div>

            {/* Theme toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="text-muted-foreground hover:text-foreground"
            >
              <Sun className="size-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute size-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
