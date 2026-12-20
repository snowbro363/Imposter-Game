import { afterEach, expect, test, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { MotionGlobalConfig } from 'motion/react'
import { App } from '../../../src/app/App'
import { loadGame } from '../../../src/app/useGameModule'
import { games } from '../../../src/app/registry'
import { storageKey } from '../../../src/games/mind-meld/useMindMeld'
import { PrefsProvider } from '../../../src/shared/prefs'

// Advance in small steps so React renders between timers.
async function wait(ms: number) {
  for (let t = 0; t < ms; t += 200) await act(async () => { await vi.advanceTimersByTimeAsync(200) })
}

afterEach(() => {
  MotionGlobalConfig.skipAnimations = false
  vi.useRealTimers()
})

test('a pair counts down, links words, matches and sees the chain', async () => {
  await loadGame(games.find(g => g.id === 'mind-meld')!)
  MotionGlobalConfig.skipAnimations = true
  vi.useFakeTimers()
  localStorage.setItem('party.prefs.v1', JSON.stringify({ muted: true, adultContent: false }))
  localStorage.setItem(storageKey, JSON.stringify({ players: ['Ana', 'Ben'], pairing: 'everyone', rounds: 2, starter: false, packs: [] }))
  history.replaceState(null, '', '/#/mind-meld')
  render(<PrefsProvider><App/></PrefsProvider>)
  fireEvent.click(screen.getByRole('button', { name: 'Start Game' }))
  await wait(600)
  expect(screen.getByText('Say any word')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: /Ready/ }))
  await wait(600)
  expect(screen.getByRole('timer').textContent).toBe('3')
  await wait(2400)
  expect(screen.getByRole('timer').textContent).toBe('Say it!')
  await wait(1400)
  // First try: different words, try again.
  fireEvent.change(screen.getByRole('textbox', { name: /Ana said/ }), { target: { value: 'milkshake' } })
  fireEvent.change(screen.getByRole('textbox', { name: /Ben said/ }), { target: { value: 'Starbucks' } })
  await wait(400)
  fireEvent.click(screen.getByRole('button', { name: /Try again/ }))
  await wait(600)
  expect(screen.getByText('Try 2 of 10')).toBeTruthy()
  expect(screen.getByRole('heading', { level: 2, name: /milkshake/ })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: /Ready/ }))
  await wait(4400)
  fireEvent.change(screen.getByRole('textbox', { name: /Ana said/ }), { target: { value: 'frappuccino' } })
  await wait(400)
  fireEvent.click(screen.getByRole('button', { name: /Matched/ }))
  await wait(600)
  expect(screen.getByText('+4 points')).toBeTruthy()
  const chain = screen.getByRole('list', { name: 'Word chain' })
  const steps = [...chain.querySelectorAll('li')].map(li => li.textContent)
  // Seating is shuffled, so either partner may be listed first.
  expect(steps[0]!.split(' + ').sort()).toEqual(['Starbucks', 'milkshake'])
  expect(steps.slice(1)).toEqual(['frappuccino'])
  fireEvent.click(screen.getByRole('button', { name: /See the results/ }))
  await wait(600)
  expect(screen.getByText('Twin Brains')).toBeTruthy()
})
