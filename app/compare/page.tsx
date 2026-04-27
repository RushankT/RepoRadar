"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Radar } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Navbar } from "@/components/navbar"
import { useCompare } from "@/context/CompareContext"
import { buildCompareHref } from "@/lib/repo-client"

export default function CompareLandingPage() {
  const router = useRouter()
  const { slotA, slotB } = useCompare()
  const compareHref = buildCompareHref(slotA, slotB)
  const selectedCount = [slotA, slotB].filter(Boolean).length

  useEffect(() => {
    if (compareHref) {
      router.replace(compareHref)
    }
  }, [compareHref, router])

  return (
    <div className="min-h-screen bg-background">
      <Navbar selectedCount={selectedCount} />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Card className="border-[0.5px] p-8 text-center">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Radar className="size-6" />
          </div>
          <h1 className="mb-3 text-2xl font-semibold text-foreground">Choose two repos to compare</h1>
          <p className="mb-6 text-muted-foreground">Add repositories from the home, search, or detail pages and we&apos;ll bring you back here automatically.</p>
          <div className="flex justify-center gap-3">
            <Button asChild variant="outline">
              <Link href="/">
                <ArrowLeft className="size-4" />
                Browse repos
              </Link>
            </Button>
            <Button asChild>
              <Link href="/search">Search repositories</Link>
            </Button>
          </div>
        </Card>
      </main>
    </div>
  )
}
