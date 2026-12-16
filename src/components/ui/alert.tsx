import { IconAlertTriangle } from "@tabler/icons-react"

/**
 * Alert from the library, in its Warning variant: status/warning/subtle with a 1px
 * status/warning/border and a 10px radius, 12px and 16px of padding. A 16px icon on the title's
 * line, then the title (text-sm/medium) over the description (text-sm), 4px apart, all in
 * status/warning/subtle-foreground. Its actions are at the right, centered.
 */
export function Alert({ title, children, actions }: { title: string; children?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div role="alert" className="bg-warning-subtle border-warning-border flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[10px] border px-4 py-3 text-[var(--ds-status-warning-subtle-foreground)]">
      <div className="flex min-w-0 flex-1 gap-3">
        <span className="shrink-0 pt-0.5">
          <IconAlertTriangle className="size-4" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-col gap-1 text-sm leading-5">
          <p className="font-medium">{title}</p>
          {children && <p className="text-pretty">{children}</p>}
        </div>
      </div>
      {actions && <div className="text-foreground flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}
