import { motion, type HTMLMotionProps } from 'framer-motion'
import { useEffect, useRef, type ReactNode } from 'react'

const paths = {
  music: 'M9 17V5l12-2v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M9 9l12-2',
  users: 'M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M12.5 7.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M16 4a4 4 0 0 1 0 7.5 M18 15a4 4 0 0 1 4 4v2',
  grids: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  sliders: 'M3 6h3m4 0h11M3 12h10m4 0h4M3 18h5m4 0h9M10 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M12 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.2q-2 1.3-2 2.5M12 17h.01',
  sound: 'M11 4 5 9H2v6h3l6 5z M15 8a6 6 0 0 1 0 8M18 4a11 11 0 0 1 0 16',
  mute: 'M11 4 5 9H2v6h3l6 5z M16 9l6 6m0-6-6 6',
  plus: 'M5 12h14M12 5v14', close: 'M6 6l12 12M6 18 18 6',
  play: 'M6 4q0-2 2-1l13 8q1.5 1 0 2L8 21q-2 1-2-1z',
  pause: 'M8 5v14M16 5v14', arrow: 'M3 12h17m-7-7 7 7-7 7',
  shuffle: 'M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2q2 0 4-3m6-6q2-3 4-3h2m-3-3 3 3-3 3',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  loop: 'M17 2l4 4-4 4 M21 6H8q-5 0-5 5 M7 22l-4-4 4-4M3 18h13q5 0 5-5',
  spy: 'M2 8q10 3 20 0v5q-1 8-10 2Q3 21 2 13zM6 12l2 1m10-1-2 1',
  check: 'M4 12l5 5L20 6', down: 'M6 9l6 6 6-6', edit: 'M4 16 17 3l4 4L8 20l-5 1zM15 5l4 4',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 15v2',
}

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill={name === 'play' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

export function Button(props: HTMLMotionProps<'button'>) {
  return <motion.button type="button" whileTap={{ scale: .96 }} transition={{ type: 'spring', stiffness: 480, damping: 24 }} {...props} />
}

export function Modal({ title, close, children, className }: { title: string; close: () => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} className={className} aria-labelledby="modal-title" onCancel={close} onClick={e => {
    if (e.target === e.currentTarget) close()
  }}>
    <div className="modal-body">
      <div className="row"><h2 id="modal-title">{title}</h2>
        <Button className="icon" onClick={close} aria-label="Close"><Icon name="close" /></Button>
      </div>
      {children}
    </div>
  </dialog>
}
