import { describe, expect, test, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { initialSettings, newMatch, reducer, type Action, type Match, type Settings } from '../../../src/games/most-likely/logic'
import { MostLikely, VoteChart } from '../../../src/games/most-likely/MostLikely'

const players = ['Ana', 'Ben', 'Cris', 'Dina']
const settings: Settings = { ...initialSettings, players, mode: 'vote' }
const play = (match: Match, ...actions: Action[]) => actions.reduce(reducer, match)
const balloting = () => play(newMatch(settings), { type: 'start', prompt: 'forget the pasalubong' }, { type: 'go' }, { type: 'ready' })

function show(match: Match, send = vi.fn()) {
  return render(<MostLikely match={match} send={send} paused={false} home={() => {}}/>)
}

describe('ballot screen', () => {
  test('holds no trace of earlier votes', () => {
    const afterVote = (target: number) => play(balloting(), { type: 'vote', target }, { type: 'ready' })
    // React's useId differs between renders; nothing else may.
    const html = (match: Match) => show(match).container.innerHTML.replace(/_r_\w+_/g, 'id')
    const first = html(afterVote(2))
    document.body.innerHTML = ''
    const second = html(afterVote(3))
    // Ben's ballot looks exactly the same whoever Ana voted for.
    expect(second).toBe(first)
    expect(screen.getByText('Ben’s vote')).toBeTruthy()
    expect(screen.queryAllByRole('button', { pressed: true })).toHaveLength(0)
    expect(document.querySelector('.ml-chart')).toBeNull()
    expect(screen.queryByText(/\d+ votes?/)).toBeNull()
  })

  test('offers everyone but the voter unless self-votes are on', () => {
    show(balloting())
    expect(screen.queryByRole('button', { name: 'Ana' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Me' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Ben' })).toBeTruthy()
    document.body.innerHTML = ''
    show(play(newMatch({ ...settings, selfVote: true }), { type: 'start', prompt: 'x' }, { type: 'go' }, { type: 'ready' }))
    expect(screen.getByRole('button', { name: 'Me' })).toBeTruthy()
  })

  test('voting sends the choice', () => {
    const send = vi.fn()
    show(balloting(), send)
    const vote = screen.getByRole('button', { name: /Vote and hide/ }) as HTMLButtonElement
    expect(vote.disabled).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Cris' }))
    fireEvent.click(vote)
    expect(send).toHaveBeenCalledWith({ type: 'vote', target: 2 })
  })
})

describe('vote chart', () => {
  test('every bar has a name and a count, most votes first', () => {
    render(<VoteChart names={players} counts={[1, 0, 3, 0]} winners={[2]}/>)
    const rows = within(screen.getByRole('list', { name: 'Votes' })).getAllByRole('listitem')
    expect(rows.map(r => r.textContent)).toEqual(['Cris3', 'Ana1', 'Ben0', 'Dina0'])
    expect(screen.getByLabelText('3 votes')).toBeTruthy()
    expect(screen.getByLabelText('1 vote')).toBeTruthy()
    expect(rows[0]!.className).toBe('won')
  })
})

describe('awards screen', () => {
  test('shows titles and a shared crown', () => {
    let match = play(newMatch({ ...settings, mode: 'point' }), { type: 'start', prompt: 'forget the pasalubong' })
    match = play(match, { type: 'go' }, { type: 'record', winners: [0, 1] }, { type: 'finish' })
    show(match)
    expect(screen.getByRole('heading', { name: 'Ana and Ben share the crown!' })).toBeTruthy()
    expect(screen.getAllByText('forget the pasalubong')).toHaveLength(2)
    expect(screen.getAllByText('Kept a clean record')).toHaveLength(2)
  })
})
