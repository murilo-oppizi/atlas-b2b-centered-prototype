/** Avatar from the library, size Md (32px), with initials in place of a photo. */
export function Avatar({ initials, label }: { initials: string; label: string }) {
  return (
    <span role="img" aria-label={label} className="bg-muted text-foreground flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-medium select-none">
      {initials}
    </span>
  )
}
