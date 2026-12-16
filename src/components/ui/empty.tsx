import { cn } from "@/lib/utils"

/**
 * The library's Empty: an icon in a grey tile, a heading, a line that says what to do next, and the
 * buttons that do it. Spec: Oppizi Component Library/Empty.
 */
export function Empty({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-col items-center gap-6 p-6 text-center", className)}>
      <div className="flex flex-col items-center gap-4 self-stretch">
        {icon && (
          <span className="bg-muted text-foreground flex size-10 items-center justify-center rounded-xl [&_svg]:size-6" aria-hidden>
            {icon}
          </span>
        )}
        <div className="flex max-w-[292px] flex-col items-center gap-1">
          <p className="text-base font-medium">{title}</p>
          {description && <p className="text-muted-foreground text-sm text-pretty">{description}</p>}
        </div>
      </div>
      {action && <div className="flex gap-2">{action}</div>}
    </div>
  )
}
