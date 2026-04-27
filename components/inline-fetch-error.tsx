"use client"

import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface InlineFetchErrorProps {
  message: string
  onRetry: () => void
}

export function InlineFetchError({ message, onRetry }: InlineFetchErrorProps) {
  return (
    <Alert variant="destructive">
      <AlertCircle />
      <AlertTitle>Something went wrong</AlertTitle>
      <AlertDescription>
        <p>{message}</p>
        <Button size="sm" variant="outline" onClick={onRetry} className="mt-2">
          Retry
        </Button>
      </AlertDescription>
    </Alert>
  )
}
