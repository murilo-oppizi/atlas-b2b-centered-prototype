/**
 * The motion scale, for what is timed in script. The same four steps and curves are in
 * index.css as --motion-* and --ease-*, where the scale is described; keep the two in step.
 */
export const MOTION = { fast: 150, base: 200, slow: 350, slower: 700 } as const

/** Things that arrive or move: quick off the mark, then they settle. */
export const EASE_ENTER = "cubic-bezier(0.22, 1, 0.36, 1)"
