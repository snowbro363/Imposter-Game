import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { initialSettings, type Settings } from '../../../src/games/character-draft/logic'
import { storageKey, useCharacterDraft } from '../../../src/games/character-draft/useCharacterDraft'

function Host() {
  const game = useCharacterDraft({ paused: false, home: () => {} })
  return <div key={game.screenKey} data-testid="game" data-finished={game.finished}>{game.screen}</div>
}
const finished = () => screen.getByTestId('game').dataset.finished === 'true'
function open(patch: Partial<Settings>) {
  localStorage.setItem(storageKey, JSON.stringify({ ...initialSettings, players: ['Ana', 'Ben', 'Cris'], ...patch }))
  render(<Host/>)
  tap(/Start Game/)
}
const tap = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })
function land() {
  tap(/Stop!/)
  wait(4000)
}
function roll() {
  tap(/^Roll$/)
  wait(500)
  land()
}

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

describe('rolling', () => {
  test('keeps rolling until stopped, then lands and asks for a slot', () => {
    open({})
    tap(/^Roll$/)
    wait(20000)
    expect(screen.getByRole('button', { name: 'Stop!' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: /^Put / })).toBeNull()
    land()
    expect(screen.getAllByRole('button', { name: /^Put .+ in / })).toHaveLength(6)
  })

  test('a double tap on Roll does not stop it', () => {
    open({})
    tap(/^Roll$/)
    tap(/Stop!/)
    wait(4000)
    expect(screen.getByRole('button', { name: 'Stop!' })).toBeTruthy()
  })

  test('re-roll spends one and rolls straight away', () => {
    open({ rerolls: 1 })
    roll()
    tap(/Roll again \(1 left\)/)
    wait(500)
    land()
    expect(screen.queryByRole('button', { name: /Roll again/ })).toBeNull()
    expect(screen.getAllByRole('button', { name: /^Put / })).toHaveLength(6)
  })

  test('with three on offer, slots wait for a pick', () => {
    open({ mode: 'team', pick: 'three' })
    roll()
    const picks = screen.getAllByRole('button', { name: /^Pick / })
    expect(picks).toHaveLength(3)
    expect(screen.queryByRole('button', { name: /^Put / })).toBeNull()
    fireEvent.click(picks[1]!)
    expect(screen.getAllByRole('button', { name: /^Put .+ in / })).toHaveLength(5)
  })
})

describe('portraits', () => {
  test('a picture that will not load leaves the drawn card and the name', () => {
    open({})
    roll()
    const name = document.querySelector('.cd-name')!.textContent
    document.querySelectorAll('.cd-reel img').forEach(img => fireEvent.error(img))
    expect(document.querySelector('.cd-reel img')).toBeNull()
    expect(document.querySelector('.cd-reel .cd-initials')!.textContent).toMatch(/^\S{1,2}$/)
    expect(document.querySelector('.cd-name')!.textContent).toBe(name)
  })
})

describe('whole games', () => {
  test('build a hero, solo', () => {
    open({ players: ['Ana'] })
    for (let i = 0; i < 6; i++) {
      roll()
      fireEvent.click(screen.getAllByRole('button', { name: /^Put / })[0]!)
      expect(screen.getByLabelText(/^Rating \d+$/)).toBeTruthy()
      tap(i < 5 ? /Roll again/ : /See the results/)
    }
    expect(finished()).toBe(true)
    expect(screen.getByRole('button', { name: /Play again/ })).toBeTruthy()
  })

  test('friends decide without seeing any ratings', () => {
    open({ mode: 'team', judge: 'friends', players: ['Ana', 'Ben'] })
    for (let i = 0; i < 10; i++) {
      roll()
      fireEvent.click(screen.getAllByRole('button', { name: /^Put / })[0]!)
      expect(screen.queryByLabelText(/^Rating/)).toBeNull()
      expect(document.querySelector('.cd-slot-value')).toBeNull()
      tap(i < 9 ? /Pass to|Roll again/ : /Time to decide/)
    }
    expect(document.querySelector('.cd-slot-value')).toBeNull()
    tap(/^Ben$/)
    tap(/Crown the winner/)
    expect(screen.getByRole('heading', { name: 'Ben wins!' })).toBeTruthy()
  })

  test('blind ranking rolls on by itself after the first', () => {
    open({ mode: 'ranking', players: ['Ana'] })
    roll()
    for (let i = 0; i < 5; i++) {
      fireEvent.click(screen.getAllByRole('button', { name: /^Put / })[0]!)
      if (i < 4) {
        wait(500)
        land()
      }
    }
    expect(screen.getByRole('heading', { name: /Ana: \d+\/100/ })).toBeTruthy()
    tap(/See the results/)
    expect(finished()).toBe(true)
  })

  test('who’s better counts the group’s votes', () => {
    open({ mode: 'versus', duels: 5, debate: 30 })
    for (let i = 0; i < 5; i++) {
      roll()
      wait(31000)
      expect(screen.getByText(/Time! Vote now/)).toBeTruthy()
      fireEvent.click(screen.getAllByRole('button', { name: / wins with / })[0]!)
      tap(i < 4 ? /Next match-up/ : /See the results/)
    }
    expect(finished()).toBe(true)
  })
})
