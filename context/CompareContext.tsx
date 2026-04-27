"use client"

import { createContext, useContext, useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import type { CompareRepo } from "@/lib/repo-client"

const STORAGE_KEY = "repo-radar-compare-slots"

type CompareContextType = {
  slotA: CompareRepo | null
  slotB: CompareRepo | null
  addToSlot: (repo: CompareRepo) => void
  removeFromSlot: (slot: "slotA" | "slotB") => void
  clearSlots: () => void
  isHydrated: boolean
}

const CompareContext = createContext<CompareContextType | null>(null)

function isRepoLike(value: any): value is CompareRepo {
  return value && typeof value === "object" && typeof value.full_name === "string"
}

function readStoredSlots(): { slotA: CompareRepo | null; slotB: CompareRepo | null } {
  if (typeof window === "undefined") {
    return { slotA: null, slotB: null }
  }

  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return { slotA: null, slotB: null }
    }

    const parsed = JSON.parse(raw)
    return {
      slotA: isRepoLike(parsed?.slotA) ? parsed.slotA : null,
      slotB: isRepoLike(parsed?.slotB) ? parsed.slotB : null,
    }
  } catch {
    return { slotA: null, slotB: null }
  }
}

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [slotA, setSlotA] = useState<CompareRepo | null>(null)
  const [slotB, setSlotB] = useState<CompareRepo | null>(null)
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    const stored = readStoredSlots()
    setSlotA(stored.slotA)
    setSlotB(stored.slotB)
    setIsHydrated(true)
  }, [])

  useEffect(() => {
    if (!isHydrated || typeof window === "undefined") {
      return
    }

    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        slotA,
        slotB,
      })
    )
  }, [isHydrated, slotA, slotB])

  const addToSlot = (repo: CompareRepo) => {
    if (!isRepoLike(repo)) {
      return
    }

    if (slotA?.full_name === repo.full_name) {
      setSlotA(repo)
      return
    }

    if (slotB?.full_name === repo.full_name) {
      setSlotB(repo)
      return
    }

    if (!slotA) {
      setSlotA(repo)
      toast.success(`${repo.name} added to comparison`)
      return
    }

    if (!slotB) {
      setSlotB(repo)
      toast.success(`${repo.name} added to comparison`)
      // Check if both slots are now filled
      if (slotA) {
        toast.success("Ready to compare — tap Compare now")
      }
      return
    }

    setSlotB(repo)
  }

  const removeFromSlot = (slot: "slotA" | "slotB") => {
    const repoToRemove = slot === "slotA" ? slotA : slotB
    if (slot === "slotA") {
      setSlotA(null)
    } else {
      setSlotB(null)
    }
    if (repoToRemove) {
      toast.info(`${repoToRemove.name} removed`)
    }
  }

  const clearSlots = () => {
    setSlotA(null)
    setSlotB(null)
  }

  const value = useMemo(
    () => ({
      slotA,
      slotB,
      addToSlot,
      removeFromSlot,
      clearSlots,
      isHydrated,
    }),
    [slotA, slotB, isHydrated]
  )

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>
}

export function useCompare() {
  const context = useContext(CompareContext)

  if (!context) {
    throw new Error("useCompare must be used within a CompareProvider")
  }

  return context
}
