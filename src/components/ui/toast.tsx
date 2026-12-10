import { IconInfoCircle, IconX } from "@tabler/icons-react"
import { toast as sonner, Toaster as SonnerToaster } from "sonner"

import { Button } from "@/components/ui/button"

/** Sonner from the Oppizi Component Library: 420px wide, 14px radius, shadow/toast. */
function ToastCard({
  id,
  title,
  description,
}: {
  id: string | number
  title: string
  description?: string
}) {
  return (
    <div className="bg-popover text-popover-foreground shadow-toast flex w-[420px] max-w-[calc(100vw-32px)] items-center gap-3 rounded-xl border p-[15px]">
      <IconInfoCircle className="size-5 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-sm font-medium">{title}</p>
        {description && <p className="text-muted-foreground text-sm">{description}</p>}
      </div>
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

export function toast(title: string, description?: string) {
  sonner.custom((id) => <ToastCard id={id} title={title} description={description} />, {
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
