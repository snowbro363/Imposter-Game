import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { initialSettings, type Settings } from '../../../src/games/rare-answer/logic'
import { storageKey, useRareAnswer } from '../../../src/games/rare-answer/useRareAnswer'

function Host() {
  const game = useRareAnswer({ paused: false, home: () => {} })
  return <div key={game.screenKey} data-testid="game" data-private={game.privateView}>{game.screen}</div>
}
function open(patch: Partial<Settings>) {
  localStorage.setItem(storageKey, JSON.stringify({ ...initialSettings, players: ['Ana', 'Ben', 'Cris'], ...patch }))
  render(<Host/>)
  tap(/Start Game/)
}
const tap = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })
beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

test('answers stay hidden while the phone is passed, then come out together', () => {
  open({})
  tap(/Everyone’s ready/)
  const typed = ['zebra crossing', 'quokka', 'quokkas']
  typed.forEach((text, i) => {
    for (const earlier of typed.slice(0, i)) expect(document.body.innerHTML).not.toContain(earlier)
    tap(/^I’m /)
    expect(screen.getByTestId('game').dataset.private).toBe('true')
    fireEvent.change(screen.getByLabelText('Your answer'), { target: { value: text } })
    tap(/Lock it in/)
  })
  expect(screen.getByRole('button', { name: /zebra crossing.*Ana.*\+3.*Rare/ })).toBeTruthy()
  expect(screen.getByRole('button', { name: /quokka.*Ben and Cris.*\+0.*Same answer/ })).toBeTruthy()
  // Overrule the match.
  tap(/quokka/)
  tap(/Not the same/)
  tap(/Count the points/)
  expect(screen.getAllByText('+3')).toHaveLength(3)
})

test('running out of time hands in whatever was typed', () => {
  open({ seconds: 15 })
  tap(/Everyone’s ready/)
  tap(/^I’m Ana/)
  fireEvent.change(screen.getByLabelText('Your answer'), { target: { value: 'axolotl' } })
  wait(15500)
  expect(screen.getByRole('button', { name: /^I’m Ben/ })).toBeTruthy()
})

test('out loud counts down before asking who was unique', () => {
  open({ mode: 'loud' })
  tap(/Count down/)
  expect(screen.queryByText('Now!')).toBeNull()
  for (let i = 0; i < 3; i++) wait(900)
  expect(screen.getByText('Now!')).toBeTruthy()
  tap(/^Ben$/)
  tap(/Give them the points/)
  expect(screen.getByText('+1')).toBeTruthy()
})
