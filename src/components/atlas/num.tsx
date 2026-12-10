import { useEffect, useRef, useState } from "react"

import { num } from "@/lib/atlas"
import { MOTION } from "@/lib/motion"

export const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** How long a number takes to count up from nothing, and to go from one value to the next. */
const INTRO_MS = 1500
const CHANGE_MS = MOTION.slower

/**
 * A number that moves only when it is news. With `intro` it counts up from zero once, fast then
 * settling, where the figure is shown for the first time. After that, whenever its value changes
 * it counts from what was on screen to the new value, so a change is seen and not just swapped in.
 */
export function Num({ value, intro = false, delay = 0, suffix = "" }: { value: number; intro?: boolean; delay?: number; suffix?: string }) {
  const [shown, setShown] = useState(intro && !still() ? 0 : value)
  // What is on screen now, and whether the first count is still to be played.
  const on = useRef(shown)
  const first = useRef(intro)
  useEffect(() => {
    const from = on.current
    if (from === value || still()) return
    const duration = first.current ? INTRO_MS : CHANGE_MS
    const t0 = performance.now() + (first.current ? delay : 0)
    let raf = 0
    const frame = (now: number) => {
      const x = Math.max(0, Math.min(1, (now - t0) / duration))
      // Ease-out-expo: most of the way in the first third, then it settles on the number.
      const v = x >= 1 ? value : Math.round(from + (value - from) * (1 - Math.pow(2, -10 * x)))
      on.current = v
      setShown(v)
      if (x >= 1) return void (first.current = false)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [value, delay])
  return num(still() ? value : shown) + suffix
}
