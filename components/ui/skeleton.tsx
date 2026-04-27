import { cn } from '@/lib/utils'

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cn('relative overflow-hidden rounded-md bg-[var(--color-background-secondary)]', className)}
      {...props}
    >
      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent dark:via-white/8 animate-[skeleton-shimmer_1.6s_ease-in-out_infinite]" />
    </div>
  )
}

export { Skeleton }
