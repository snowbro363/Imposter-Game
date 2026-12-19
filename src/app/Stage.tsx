import { useEffect, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'

/**
 * Animated container for one screen. A new `screenKey` fades the old screen out and the new one in,
 * scrolls to the top and moves focus to <main> for screen readers. Private screens leave instantly
 * so a secret never lingers on screen while the phone changes hands.
 */
export function Stage({ screenKey, instantExit, className, children }: {
  screenKey: string; instantExit: boolean; className: string; children: ReactNode
}) {
  useEffect(() => {
    window.scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [screenKey])
  return <AnimatePresence mode="wait" initial={false}>
    <motion.div key={screenKey} initial={{ opacity: 0, y: 12, scale: .985 }} animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: instantExit ? 0 : .1 } }}
      transition={{ duration: .22 }} className={className}>
      {children}
    </motion.div>
  </AnimatePresence>
}
