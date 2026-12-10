/**
 * Progress from the library: an 8px track in neutral/muted, filled with action/primary.
 * No width transition: the value arrives on every frame, and easing it would leave the bar behind the numbers.
 */
export function Progress({ value, "aria-label": ariaLabel }: { value: number; "aria-label": string }) {
  return (
    <div role="progressbar" aria-label={ariaLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)} className="bg-muted h-2 w-full overflow-hidden rounded-full">
      <div className="bg-primary h-full rounded-full" style={{ width: value + "%" }} />
    </div>
  )
}
