import { useInView, useMotionValue, useSpring } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

type AnimatedNumberProps = {
  value: number
  /** Keeps the animation in the caller's units — currency, percent or plain. */
  format?: (value: number) => string
  className?: string
  durationSeconds?: number
}

/** Counts up to `value` the first time it scrolls into view. */
export function AnimatedNumber({
  value,
  format = (n) => String(Math.round(n)),
  className,
  durationSeconds = 1.1,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-40px' })
  const target = useMotionValue(0)
  const spring = useSpring(target, { duration: durationSeconds * 1000, bounce: 0 })
  const [display, setDisplay] = useState(() => format(0))

  useEffect(() => {
    if (isInView) target.set(value)
  }, [isInView, value, target])

  useEffect(() => spring.on('change', (n) => setDisplay(format(n))), [spring, format])

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  )
}
