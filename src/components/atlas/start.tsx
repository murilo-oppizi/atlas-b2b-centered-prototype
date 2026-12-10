import { IconBuilding, IconChartBar, IconTargetArrow, IconX } from "@tabler/icons-react"

import { AttachButton, FileChip, SendButton } from "@/components/atlas/chat"
import { Button } from "@/components/ui/button"

import { IDEAS } from "@/lib/atlas"
import { cn } from "@/lib/utils"

const ICONS = { target: IconTargetArrow, chart: IconChartBar, building: IconBuilding }

/** The Oppizi bird on its tile. Decoration: it plays once when the screen opens. */
export function Mark() {
  return (
    <div className="atlas-mark" aria-hidden="true">
      <span className="ai-ring">
        <span className="ai-glow halo" />
        <span className="ai-glow" />
      </span>
      <div className="tile">
        <span className="glow" />
        <svg viewBox="0.33 -3.68 17.2 17.2" width="35" height="35" fill="none">
          <path
            className="leaf"
            fillRule="evenodd"
            clipRule="evenodd"
            d="M7.85743 4.69115C7.85743 4.69115 7.90568 7.79138 5.21024 7.92846C2.51529 8.06461 0.830078 5.55748 0.830078 5.55748C0.830078 5.55748 7.52069 4.91963 7.85743 4.69115Z"
          />
          <path
            className="wing"
            fillRule="evenodd"
            clipRule="evenodd"
            d="M16.9745 0.984375C16.9745 0.984375 10.7912 1.29207 8.07384 0.984375C8.07384 0.984375 10.2292 6.98055 6.15332 8.72242C6.15332 8.72242 8.58943 9.03064 10.6978 8.72242C12.8057 8.41472 17.4905 7.23688 16.9745 0.984375Z"
          />
        </svg>
      </div>
    </div>
  )
}

/** The start of Atlas B2B: one question, one field, three ideas. */
export function Start({
  value,
  file,
  onRemoveFile,
  onAttach,
  onChange,
  onSend,
  onIdea,
  leaving,
}: {
  /** The first message is sent: all but the field fades, and the field goes on to the conversation. */
  leaving?: boolean
  value: string
  file: string | null
  onRemoveFile: () => void
  onAttach: (name: string) => void
  onChange: (value: string) => void
  onSend: () => void
  onIdea: (text: string) => void
}) {
  const ready = !!value.trim() || !!file
  return (
    <div className="bg-canvas quiet-scrollbar flex min-w-0 flex-1 flex-col items-center overflow-y-auto px-6 pt-12 pb-[9vh]">
      <div className={cn("m-auto w-full max-w-[640px] text-center", leaving && "start-leave")}>
        <Mark />
        <h1 className="mt-6 text-[32px] leading-10 font-semibold tracking-tight text-balance">Who do you want to reach?</h1>
        <p className="text-muted-foreground mx-auto mt-2 max-w-[470px] text-base">
          Describe the companies and the people. You review the plan and the tokens before anything runs.
        </p>

        <div
          data-start-field
          className={cn(
            "bg-outline-bg border-input mt-8 rounded-lg border text-left shadow-sm",
            "transition-[border-color,box-shadow] duration-fast focus-within:border-ring focus-within:shadow-[var(--ds-shadow-sm),var(--ds-focus-default)]"
          )}
        >
          {file && (
            <div className="px-4 pt-4">
              <FileChip
                file={file}
                action={
                  <Button variant="ghost" size="icon-2xs" aria-label="Remove file" onClick={onRemoveFile}>
                    <IconX />
                  </Button>
                }
              />
            </div>
          )}
          <textarea
            data-field="c"
            rows={2}
            aria-label="Describe the people you want to reach"
            placeholder="Describe the people you want to reach"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault()
                onSend()
              }
            }}
            className="placeholder:text-muted-foreground block min-h-[88px] w-full resize-none bg-transparent px-4 pt-4 pb-1 text-base outline-none"
          />
          {/* Attach a file, in Ghost, then send: the same size, on one line. */}
          <div className="flex items-center justify-end gap-1 p-2">
            <AttachButton size="icon-sm" onPick={onAttach} />
            <SendButton size="icon-sm" ready={ready} onClick={onSend} />
          </div>
        </div>

        {/* Separator from the library with a label in the middle: it says what the cards are. */}
        <div className="text-muted-foreground mt-6 flex items-center gap-3 text-xs">
          <span className="bg-border h-px flex-1" />
          Or start from an example
          <span className="bg-border h-px flex-1" />
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-left max-sm:grid-cols-1">
          {IDEAS.map((idea) => {
            const Icon = ICONS[idea.icon]
            return (
              <button
                key={idea.text}
                type="button"
                onClick={() => onIdea(idea.text)}
                className="focus-ring bg-outline-bg flex flex-col items-start gap-3 rounded-md border p-4 text-left text-sm shadow-sm transition-shadow duration-fast hover:shadow-md active:opacity-60"
              >
                <span className="bg-brand-subtle text-brand-solid flex size-8 items-center justify-center rounded-md">
                  <Icon className="size-4" />
                </span>
                {idea.text}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
