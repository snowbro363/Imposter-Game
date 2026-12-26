import { afterEach, expect, test, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { MotionGlobalConfig } from 'motion/react'
import { App } from '../../../src/app/App'
import { games } from '../../../src/app/registry'
import { loadGame } from '../../../src/app/useGameModule'
import { PrefsProvider } from '../../../src/shared/prefs'

async function wait(ms: number) {
  for (let t = 0; t < ms; t += 200) await act(async () => { await vi.advanceTimersByTimeAsync(200) })
}

async function open(adultContent = false) {
  // Games load on demand; fetch this one before fake timers take over.
  await loadGame(games.find(g => g.id === 'on-the-scale')!)
  MotionGlobalConfig.skipAnimations = true
  vi.useFakeTimers()
  localStorage.setItem('party.prefs.v1', JSON.stringify({ muted: true, adultContent }))
  history.replaceState(null, '', '/#/on-the-scale')
  render(<PrefsProvider><App/></PrefsProvider>)
  await wait(200)
}

afterEach(() => {
  MotionGlobalConfig.skipAnimations = false
  vi.useRealTimers()
})

const target = () => screen.queryByRole('img', { name: /^Target at \d+/ })

test('the closed clue card holds no target, and the open one does', async () => {
  await open()
  fireEvent.click(screen.getByRole('button', { name: 'Start Game' }))
  await wait(600)
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Pass the phone toPlayer 1')
  const card = screen.getByRole('button', { name: /Tap to reveal/ })
  expect(target()).toBeNull()
  expect(document.querySelector('.sk-bands, .sk-target')).toBeNull()

  fireEvent.click(card)
  await wait(400)
  expect(target()).not.toBeNull()
  expect(document.querySelector('.sk-bands')).not.toBeNull()

  fireEvent.click(card)
  await wait(400)
  expect(target()).toBeNull()
  expect(document.querySelector('.sk-bands')).toBeNull()

  // A new card starts closed too.
  fireEvent.click(card)
  await wait(400)
  fireEvent.click(screen.getByRole('button', { name: /New card/ }))
  await wait(400)
  expect(target()).toBeNull()
})

test('a team turn: drag and key the needle, call a side, see the reveal', async () => {
  await open()
  fireEvent.click(screen.getByRole('button', { name: 'Start Game' }))
  await wait(600)
  fireEvent.click(screen.getByRole('button', { name: /Tap to reveal/ }))
  await wait(400)
  fireEvent.click(screen.getByRole('button', { name: /I have my clue/ }))
  await wait(600)

  const slider = screen.getByRole('slider')
  expect(slider.getAttribute('aria-valuenow')).toBe('50')
  expect(target()).toBeNull()
  fireEvent.keyDown(slider, { key: 'ArrowRight' })
  expect(slider.getAttribute('aria-valuenow')).toBe('51')
  fireEvent.keyDown(slider, { key: 'PageUp' })
  expect(slider.getAttribute('aria-valuenow')).toBe('61')
  fireEvent.keyDown(slider, { key: 'ArrowLeft' })
  expect(slider.getAttribute('aria-valuenow')).toBe('60')
  fireEvent.keyDown(slider, { key: 'End' })
  expect(slider.getAttribute('aria-valuenow')).toBe('100')
  fireEvent.keyDown(slider, { key: 'Home' })
  expect(slider.getAttribute('aria-valuenow')).toBe('0')

  // Pointer drags map through the dial's on-screen box (240×132 units drawn at 480×264 px).
  slider.getBoundingClientRect = () => ({ left: 0, top: 0, width: 480, height: 264, right: 480, bottom: 264, x: 0, y: 0, toJSON: () => ({}) })
  fireEvent.pointerDown(slider, { clientX: 240, clientY: 20, pointerId: 1 })
  expect(slider.getAttribute('aria-valuenow')).toBe('50')
  fireEvent.pointerMove(slider, { clientX: 460, clientY: 238, pointerId: 1 })
  expect(slider.getAttribute('aria-valuenow')).toBe('100')
  fireEvent.pointerUp(slider, { pointerId: 1 })
  fireEvent.pointerMove(slider, { clientX: 20, clientY: 238, pointerId: 1 })
  expect(slider.getAttribute('aria-valuenow')).toBe('100')

  fireEvent.click(screen.getByRole('button', { name: /Lock it in/ }))
  await wait(600)
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Team Ube: left or right?')
  fireEvent.click(screen.getByRole('button', { name: /Left/ }))
  await wait(1600)
  expect(target()).not.toBeNull()
  expect(screen.getByText(/Team Ube called left/)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: /Next clue/ }))
  await wait(600)
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Pass the phone toPlayer 3')
})

test('the 18+ pack shows only when the 18+ setting is on', async () => {
  await open(false)
  expect(screen.queryByRole('button', { name: /After Dark/ })).toBeNull()
  expect(screen.getByRole('button', { name: /Dark Humor/ })).toBeTruthy()
})

test('the 18+ pack is on and can be switched off once the 18+ setting is on', async () => {
  await open(true)
  const chip = screen.getByRole('button', { name: /After Dark/ })
  expect(chip.getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(chip)
  expect(chip.getAttribute('aria-pressed')).toBe('false')
})
