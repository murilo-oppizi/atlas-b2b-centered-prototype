import {
  IconSparkles2,
  IconBriefcase,
  IconBuilding,
  IconCalendar,
  IconChartBar,
  IconDatabase,
  IconExternalLink,
  IconHelpCircle,
  IconLayoutKanban,
  IconLayoutSidebar,
  IconLock,
  IconLogout,
  IconMail,
  IconMapPin,
  IconMessages,
  IconMoon,
  IconPhoto,
  IconReceipt,
  IconSearch,
  IconSettings,
  IconSun,
  IconTargetArrow,
  IconWallet,
  IconWorld,
  type Icon,
} from "@tabler/icons-react"

import { Logo } from "@/components/shell/sidebar"
import { Tooltip } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

type Item = { label: string; icon: Icon; /** Opens another Oppizi platform, in a new tab. */ external?: boolean; /** The one page of Core this prototype has. */ atlas?: boolean }

/*
 * The Core sidebar, as in the Core frames of the White-label file: the search, the pages of Core,
 * then Oppizi's other platforms, with Settings and whoever is signed in at the foot. Core has no
 * header: everything that is not the page is here.
 *
 * Atlas B2B is the first of Oppizi's platforms in the list, and opens inside Core: the audiences
 * built for teams are listed there, and a new one starts from that list.
 */
const SECTIONS: { title: string; items: Item[] }[] = [
  {
    title: "CORE",
    items: [
      { label: "Organizations", icon: IconBuilding },
      { label: "Campaigns", icon: IconTargetArrow },
      { label: "DM Workflows", icon: IconMail },
      { label: "Countries", icon: IconWorld },
      { label: "Cities", icon: IconMapPin },
      { label: "Chat", icon: IconMessages },
    ],
  },
  {
    title: "OPPIZI PLATFORMS",
    items: [
      { label: "Atlas B2B", icon: IconSparkles2, atlas: true },
      { label: "Creative", icon: IconPhoto },
      { label: "Vault", icon: IconLock, external: true },
      { label: "Procurement", icon: IconWallet, external: true },
      { label: "Management", icon: IconBriefcase, external: true },
      { label: "Calendar", icon: IconCalendar, external: true },
      { label: "Data", icon: IconDatabase, external: true },
      { label: "Quote Manager", icon: IconReceipt },
      { label: "Sales Platform", icon: IconChartBar, external: true },
      { label: "Planka", icon: IconLayoutKanban, external: true },
    ],
  },
]

export function CoreSidebar({
  collapsed,
  onToggle,
  theme,
  onToggleTheme,
  onAtlas,
  onOther,
}: {
  collapsed: boolean
  onToggle: () => void
  theme: "light" | "dark"
  onToggleTheme: () => void
  /** Atlas B2B, the page that is open. */
  onAtlas: () => void
  /** A click on an existing Core page, outside this prototype. */
  onOther: () => void
}) {
  const row = (it: Item) => (
    <Tooltip key={it.label} content={it.label} side="right" disabled={!collapsed}>
      <button
        type="button"
        onClick={it.atlas ? onAtlas : onOther}
        aria-current={it.atlas ? "page" : undefined}
        aria-label={collapsed ? it.label : undefined}
        className={cn(
          "focus-ring flex h-9 shrink-0 items-center gap-3 rounded-md text-left text-sm font-medium transition-colors active:opacity-60",
          collapsed ? "w-9 justify-center" : "w-full px-3",
          it.atlas ? "bg-brand-subtle text-brand-solid" : "text-foreground hover:bg-accent"
        )}
      >
        <it.icon className="size-[18px] shrink-0" stroke={1.67} />
        {!collapsed && <span className="min-w-0 flex-1 truncate">{it.label}</span>}
        {!collapsed && it.external && <IconExternalLink className="text-muted-foreground size-3.5 shrink-0" />}
      </button>
    </Tooltip>
  )
  const foot = (label: string, icon: React.ReactNode, onClick: () => void) => (
    <Tooltip content={label} side="top">
      <button type="button" aria-label={label} onClick={onClick} className="focus-ring text-foreground hover:bg-accent flex size-7 shrink-0 items-center justify-center rounded-md transition-colors [&_svg]:size-4">
        {icon}
      </button>
    </Tooltip>
  )
  return (
    <aside data-testid="core-sidebar" className={cn("bg-card flex h-full shrink-0 flex-col shadow-[inset_-1px_0_0_0_var(--ds-interaction-border)] transition-[width] duration-slow ease-enter", collapsed ? "w-[60px]" : "w-[280px]")}>
      <div className={cn("flex h-14 shrink-0 items-center border-b", collapsed ? "justify-center" : "justify-between pr-4 pl-5")}>
        {!collapsed && <Logo iconOnly={false} />}
        <Tooltip content={collapsed ? "Expand sidebar" : "Collapse sidebar"} side={collapsed ? "right" : "bottom"}>
          <button type="button" onClick={onToggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!collapsed} className="focus-ring text-foreground hover:bg-accent flex size-7 items-center justify-center rounded-md transition-colors">
            <IconLayoutSidebar className="size-4" />
          </button>
        </Tooltip>
      </div>

      {!collapsed && (
        <div className="shrink-0 px-3 pt-3">
          <button type="button" onClick={onOther} className="focus-ring bg-outline-bg border-input text-muted-foreground hover:bg-accent/60 flex h-9 w-full items-center gap-2 rounded-md border px-[11px] text-left text-sm transition-colors">
            <IconSearch className="size-4 shrink-0" />
            Search…
          </button>
        </div>
      )}

      <nav className={cn("quiet-scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto py-3", collapsed ? "items-center px-0" : "px-3")} aria-label="Main">
        {SECTIONS.map((section) => (
          <div key={section.title} className={cn("flex flex-col gap-0.5", collapsed && "items-center")}>
            <div className={cn("text-muted-foreground flex h-7 items-center text-[11px] font-medium tracking-wide whitespace-nowrap", !collapsed && "px-3")}>
              {collapsed ? <span className="bg-border h-px w-6" /> : section.title}
            </div>
            {section.items.map(row)}
          </div>
        ))}
      </nav>

      <div className={cn("shrink-0 py-2", collapsed ? "flex justify-center" : "px-3")}>{row({ label: "Settings", icon: IconSettings })}</div>
      <div className={cn("flex shrink-0 items-center gap-2 border-t", collapsed ? "h-14 justify-center" : "h-14 pr-3 pl-5")}>
        <span role="img" aria-label="Alec Admin" className="bg-brand-subtle text-brand-solid flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-medium select-none">
          AA
        </span>
        {!collapsed && (
          <>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm leading-5 font-medium">Alec Admin</span>
              <span className="text-muted-foreground truncate text-xs leading-4">Oppizi</span>
            </span>
            {foot("Help", <IconHelpCircle />, onOther)}
            {foot(theme === "light" ? "Dark mode" : "Light mode", theme === "light" ? <IconMoon /> : <IconSun />, onToggleTheme)}
            {foot("Sign out", <IconLogout />, onOther)}
          </>
        )}
      </div>
    </aside>
  )
}
