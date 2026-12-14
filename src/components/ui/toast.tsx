import { IconAlertCircle, IconInfoCircle, IconX } from "@tabler/icons-react"
import { toast as sonner, Toaster as SonnerToaster } from "sonner"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * Sonner from the Oppizi Component Library: 420px wide, 14px radius, shadow/toast. Two of its
 * states are used here. Default is the popover's surface with a muted description and an Outline
 * action. Error is the destructive subtle fill with its border; the icon (alertCircle), the title
 * and the description all take its foreground, and the action has no outline.
 */
function ToastCard({
  id,
  title,
  description,
  error,
  action,
}: {
  id: string | number
  title: string
  description?: string
  /** Something failed: the library's Error state. */
  error?: boolean
  /** One thing to do about it: the toast goes away once it is done. */
  action?: { label: string; onClick: () => void }
}) {
  return (
    <div
      className={cn(
        "shadow-toast flex w-[420px] max-w-[calc(100vw-32px)] items-center gap-3 rounded-xl border p-[15px]",
        error ? "bg-destructive-subtle border-destructive-border text-[var(--ds-action-destructive-subtle-foreground)]" : "bg-popover text-popover-foreground"
      )}
    >
      {error ? <IconAlertCircle className="size-5 shrink-0" /> : <IconInfoCircle className="size-5 shrink-0" />}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-sm font-medium">{title}</p>
        {description && <p className={cn("text-sm", !error && "text-muted-foreground")}>{description}</p>}
      </div>
      {action && (
        <Button
          variant={error ? "ghost" : "outline"}
          size="xs"
          onClick={() => {
            action.onClick()
            sonner.dismiss(id)
          }}
        >
          {action.label}
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label="Dismiss"
        onClick={() => sonner.dismiss(id)}
      >
        <IconX />
      </Button>
    </div>
  )
}

export function toast(title: string, description?: string, error?: boolean, action?: { label: string; onClick: () => void }) {
  sonner.custom((id) => <ToastCard id={id} title={title} description={description} error={error} action={action} />, {
    duration: 6000,
  })
}

export function Toaster() {
  return (
    <SonnerToaster
      position="top-right"
      offset={32}
      gap={12}
      style={{ "--width": "420px" } as React.CSSProperties}
    />
  )
}
