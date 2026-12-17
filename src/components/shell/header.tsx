import { IconCoin, IconMoon, IconSparkles2, IconSun } from "@tabler/icons-react"

import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { Tooltip } from "@/components/ui/tooltip"
import { ACC, CLIENT_USER, accountLabel } from "@/lib/atlas"

/** A small US flag beside the account's name, as in JP's prototype. */
function Flag() {
  return (
    <span
      aria-hidden="true"
      className="relative h-[11px] w-4 shrink-0 overflow-hidden rounded-xs bg-[repeating-linear-gradient(180deg,#b91c1c_0_1.6px,#fff_1.6px_3.2px)]"
    >
      <span className="absolute top-0 left-0 h-1.5 w-[7px] bg-[#1e3a8a]" />
    </span>
  )
}

/**
 * The Oppizi AI ring, as on the Route suggestions button of the EDDM waves prototype: a
 * pink-to-indigo arc that circles `children`, with a soft halo behind it. Both layers are 1px
 * larger than the button, so the arc shows as a hairline just outside the button's own border.
 * Pressing the button dims the whole group, so the arc never shows through the button's face.
 */
export function AiRing({ children }: { children: React.ReactNode }) {
  const layer =
    "ai-glow absolute -inset-px rounded-[calc(var(--ds-radius-md)+1px)] [--glow-speed:3.5s]"
  return (
    <div className="relative shrink-0 transition-opacity duration-fast has-[button:active]:opacity-60">
      <span aria-hidden="true" className={`${layer} opacity-50 blur-[3px]`} />
      <span aria-hidden="true" className={layer} />
      {children}
    </div>
  )
}

export function Header({
  theme,
  onToggleTheme,
  tokens,
  account,
  onAct,
}: {
  theme: "light" | "dark"
  onToggleTheme: () => void
  /** The token balance, which goes down while an audience is built. */
  tokens: string
  account: number
  onAct: (action: string) => void
}) {
  return (
    <header data-testid="header" className="bg-card flex h-[72px] shrink-0 items-center justify-end gap-4 px-4 shadow-[inset_0_-1px_0_0_var(--ds-interaction-border)]">
      <div className="w-[240px] max-[760px]:hidden">
        <Select
          size="sm"
          aria-label="Account"
          value={String(account)}
          onValueChange={(value) => onAct("acc:" + value)}
          options={ACC.map((_, i) => ({ value: String(i), label: accountLabel(i) }))}
          leading={<Flag />}
        />
      </div>
      <div className="flex items-center gap-2">
        <AiRing>
          {/* The fill is the opaque card colour: the outline token is see-through in dark mode
              and would let the ring show through the button. */}
          <button
            type="button"
            onClick={() => onAct("out")}
            className="focus-ring bg-card text-foreground inset-ring-border hover:bg-accent relative inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-md px-3 text-sm font-medium whitespace-nowrap shadow-xs inset-ring transition-colors select-none max-[760px]:hidden"
          >
            <IconSparkles2 className="size-4" />
            Ask AI Assistant
          </button>
        </AiRing>
        <Button variant="outline" size="sm" onClick={() => onAct("tokens")} className="tabular-nums">
          <IconCoin />
          {tokens} tokens{ACC[account].own ? " · at cost" : ""}
        </Button>
        <Tooltip
          content={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          side="bottom"
        >
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <IconSun /> : <IconMoon />}
          </Button>
        </Tooltip>
        {/* The person signed in, as the audiences they make are signed: Jamie Rivera. */}
        <Avatar initials={CLIENT_USER.split(" ").map((w) => w[0]).join("")} label="Your account" />
      </div>
    </header>
  )
}
