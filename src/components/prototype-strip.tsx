import { IconRefresh } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { JUMPS, nextOf, whereOf, type State } from "@/lib/atlas"
import { cn } from "@/lib/utils"

/**
 * Not part of the product: the strip above the page, from JP's prototype, for whoever is
 * presenting. It jumps to each designed state, starts again, and its primary button does the
 * next natural click of the story.
 *
 * It is always dark, whatever the page's mode: data-theme="dark" on the strip itself switches
 * the library's tokens for everything inside it.
 */
export function PrototypeStrip({ st, onAct }: { st: State; onAct: (action: string) => void }) {
  const next = nextOf(st)
  const where = whereOf(st)
  return (
    <div
      data-theme="dark"
      className="bg-background text-foreground relative z-[55] flex min-h-12 shrink-0 flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 text-sm"
    >
      <span className="font-semibold">Prototype</span>
      <span className="text-muted-foreground">Client in OS</span>
      <div className="flex min-w-0 flex-1 flex-wrap gap-0.5" role="group" aria-label="Jump to a state">
        {JUMPS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={key === where}
            onClick={() => onAct("jump:" + key)}
            className={cn(
              "focus-ring h-7 rounded-md px-2 text-xs font-medium whitespace-nowrap transition-colors",
              key === where
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <Button variant="ghost" size="sm" onClick={() => onAct("restart")}>
        <IconRefresh />
        Restart
      </Button>
      {next ? (
        <Button size="sm" onClick={() => onAct(next[0])}>
          Next: {next[1]}
        </Button>
      ) : (
        <Button size="sm" disabled>
          One moment…
        </Button>
      )}
    </div>
  )
}
