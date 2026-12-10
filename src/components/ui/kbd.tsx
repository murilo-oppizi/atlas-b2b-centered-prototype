import { cn } from "@/lib/utils"

/** Kbd from the library: 20px tall, 6px radius, neutral/muted. */
export function Kbd({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <kbd className={cn("bg-muted text-muted-foreground inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-sm px-1 font-sans text-xs font-medium", className)}>
      {children}
    </kbd>
  )
}
