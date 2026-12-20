import { afterEach, expect, test, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { MotionGlobalConfig } from 'motion/react'
import { App } from '../../../src/app/App'
import { loadGame } from '../../../src/app/useGameModule'
import { games } from '../../../src/app/registry'
import { PrefsProvider } from '../../../src/shared/prefs'

// Advance in small steps so React renders between timers.
async function wait(ms: number) {
  for (let t = 0; t < ms; t += 200) await act(async () => { await vi.advanceTimersByTimeAsync(200) })
}

afterEach(() => {
  MotionGlobalConfig.skipAnimations = false
  vi.useRealTimers()
})

test('a turn plays with the tap zones and ends in a recap', async () => {
  // Games load on demand; fetch this one before fake timers take over.
  await loadGame(games.find(g => g.id === 'forehead-guess')!)
  MotionGlobalConfig.skipAnimations = true
  vi.useFakeTimers()
  localStorage.setItem('party.prefs.v1', JSON.stringify({ muted: true, adultContent: false }))
  history.replaceState(null, '', '/#/forehead-guess')
  render(<PrefsProvider><App/></PrefsProvider>)
  fireEvent.click(screen.getByRole('button', { name: 'Start Game' }))
  await wait(600)
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Player 1 guesses')
  fireEvent.click(screen.getByRole('button', { name: /Start turn/ }))
  await wait(600)
  // 3-2-1 lead-in before the card shows.
  expect(screen.queryByRole('button', { name: /Correct/ })).toBeNull()
  await wait(2600)
  const turn = screen.getByRole('region', { name: /turn/ })
  const first = turn.querySelector('.fg-card h1')!.textContent
  fireEvent.click(screen.getByRole('button', { name: /Correct/ }))
  await wait(400)
  const second = turn.querySelector('.fg-card h1')!.textContent
  fireEvent.click(screen.getByRole('button', { name: /Pass/ }))
  expect(turn.querySelector('.fg-flash.pass')).toBeTruthy()
  await wait(61000)
  await wait(600)
  expect(screen.queryByRole('region', { name: /turn/ })).toBeNull()
  const correct = document.querySelector('.fg-recap .correct')!
  const passed = document.querySelector('.fg-recap .pass')!
  expect(correct.textContent).toContain(first)
  expect(passed.textContent).toContain(second)
  expect(screen.getByRole('button', { name: /Next turn/ })).toBeTruthy()
})
