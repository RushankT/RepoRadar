"use client"

import { useEffect, useState } from "react"

export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false)

  useEffect(() => {
    const sync = () => setIsOffline(!window.navigator.onLine)
    sync()

    window.addEventListener("online", sync)
    window.addEventListener("offline", sync)

    return () => {
      window.removeEventListener("online", sync)
      window.removeEventListener("offline", sync)
    }
  }, [])

  if (!isOffline) {
    return null
  }

  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/70 dark:text-amber-200">
      You appear to be offline — some features may not work
    </div>
  )
}
