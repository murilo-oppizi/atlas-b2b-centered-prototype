import { cn } from "@/lib/utils"

/** Card from the library, size Sm: 16px padding, 14px radius, 1px border, shadow/sm. */
export function Card({
  className,
  style,
  children,
}: {
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
}) {
  return (
    <div className={cn("bg-card text-card-foreground flex flex-col gap-3 rounded-xl border p-[15px] shadow-sm", className)} style={style}>
      {children}
    </div>
  )
}
