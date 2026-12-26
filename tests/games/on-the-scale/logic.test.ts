import { describe, expect, test } from 'vitest'
import { spectrumId, spectrumPacks, type Spectrum } from '../../../src/content/prompts/on-the-scale'
import { deal, drawSpectrum, historyKey } from '../../../src/games/on-the-scale/cards'
import { activePacks, angleToValue, bands, bonusFor, coopCards, dial, drawTarget, initialSettings, isOver,
  maxCoopScore, newMatch, pointToValue, rating, reducer, score, scoreForDistance, settingsError, turnInfo,
  valueToAngle, valueToPoint, visiblePacks, winner, type Action, type Match, type Settings } from '../../../src/games/on-the-scale/logic'
import { loadSettings, storageKey } from '../../../src/games/on-the-scale/useOnTheScale'
import { readHistory } from '../../../src/shared/lib/bag'
import { seeded } from '../../../src/shared/lib/rng'

const card: Spectrum = ['Cold', 'Hot']
const teams: Settings = {
  ...initialSettings, mode: 'teams', goal: 'points', target: 10, bonus: true,
  teams: [{ name: 'Mango', players: ['Ana', 'Ben', 'Cris'] }, { name: 'Ube', players: ['Dina', 'Eli'] }],
}
const coop: Settings = { ...initialSettings, mode: 'coop', players: ['Ana', 'Ben', 'Cris'] }

const play = (match: Match, ...actions: Action[]) => actions.reduce(reducer, match)
const start = (settings: Settings, target = 50) => play(newMatch(settings), { type: 'start', card, target })
/** One whole turn: give the clue, lock the needle, make the call, reveal, then deal the next card. */
function turn(match: Match, needle: number, target: number, side: 'left' | 'right' | null = null, nextTarget = 50) {
  const live = match.phase === 'clue' ? { ...match, target } : match
  let m = play(live, { type: 'clued' }, { type: 'lock', needle })
  if (m.phase === 'call') m = reducer(m, { type: 'call', side })
  return m.phase === 'reveal' && !isOver(m) ? reducer(m, { type: 'next', card, target: nextTarget }) : m
}

describe('scoring bands', () => {
  test('band edges are inclusive and symmetric', () => {
    expect(bands.map(b => [b.reach, b.points])).toEqual([[3, 4], [7, 3], [12, 2]])
    const expected: [number, number][] = [[0, 4], [3, 4], [3.01, 3], [4, 3], [7, 3], [7.5, 2], [8, 2], [12, 2], [12.01, 0], [13, 0], [100, 0]]
    for (const [distance, points] of expected) {
      expect(scoreForDistance(distance)).toBe(points)
      expect(scoreForDistance(-distance)).toBe(points)
    }
  })

  test('score is a function of the needle–target distance only', () => {
    expect(score(50, 50)).toBe(4)
    expect(score(53, 50)).toBe(4)
    expect(score(46, 50)).toBe(3)
    expect(score(62, 50)).toBe(2)
    expect(score(37, 50)).toBe(0)
    for (const [needle, target] of [[10, 20], [90, 80], [0, 12], [100, 88]] as const)
      expect(score(needle, target)).toBe(score(target, needle))
  })
})

describe('bonus call', () => {
  test('a correct side earns 1, a wrong side, no call or a dead-on needle earns 0', () => {
    expect(bonusFor('left', 60, 40)).toBe(1)
    expect(bonusFor('right', 60, 40)).toBe(0)
    expect(bonusFor('right', 40, 60)).toBe(1)
    expect(bonusFor('left', 40, 60)).toBe(0)
    expect(bonusFor('left', 50, 50)).toBe(0)
    expect(bonusFor('right', 50, 50)).toBe(0)
    expect(bonusFor(null, 60, 40)).toBe(0)
  })

  test('the bonus goes to the other team, and is skipped when the call is off', () => {
    const m = play(start(teams, 40), { type: 'clued' }, { type: 'lock', needle: 60 })
    expect(m.phase).toBe('call')
    const right = reducer(m, { type: 'call', side: 'left' })
    expect(right.phase).toBe('reveal')
    expect(right.scores).toEqual([0, 1])
    expect(right.rounds[0]).toMatchObject({ team: 0, giver: 'Ana', target: 40, needle: 60, points: 0, call: 'left', bonus: 1 })
    expect(reducer(m, { type: 'call', side: 'right' }).scores).toEqual([0, 0])

    const off = play(start({ ...teams, bonus: false }, 48), { type: 'clued' }, { type: 'lock', needle: 50 })
    expect(off.phase).toBe('reveal')
    expect(off.scores).toEqual([4, 0])
    expect(reducer(off, { type: 'call', side: 'left' })).toBe(off)
  })
})

describe('teams', () => {
  test('teams alternate and clue-givers rotate within each team', () => {
    let m = start(teams)
    const givers: string[] = []
    for (let i = 0; i < 8; i++) {
      const info = turnInfo(m)
      givers.push(info.team + ':' + info.giver)
      m = turn(m, 0, 100)
    }
    expect(givers).toEqual(['0:Ana', '1:Dina', '0:Ben', '1:Eli', '0:Cris', '1:Dina', '0:Ana', '1:Eli'])
  })

  test('first to the target wins, and a tie past it plays on', () => {
    let m = start({ ...teams, bonus: false, target: 6 })
    m = turn(m, 50, 50) // Mango 4
    m = turn(m, 50, 50) // Ube 4
    m = turn(m, 50, 60) // Mango +2 → 6
    expect(m.phase).toBe('reveal')
    expect(m.scores).toEqual([6, 4])
    expect(isOver(m)).toBe(true)
    expect(winner(m)).toBe(0)
    expect(reducer(m, { type: 'next' }).phase).toBe('results')
  })

  test('a tie at or past the target plays on until one team leads', () => {
    let m = start({ ...teams, target: 6 })
    m = turn(m, 50, 55, 'right') // Mango 3, Ube calls right +1 → 3–1
    m = turn(m, 50, 50, 'left') // Ube 4, Mango's call misses → 3–5
    m = turn(m, 50, 55, 'right') // Mango 3, Ube +1 → 6–6
    expect(m.scores).toEqual([6, 6])
    expect(m.phase).toBe('clue')
    m = turn(m, 50, 50, 'left') // Ube 4 → 6–10
    expect(m.phase).toBe('reveal')
    expect(winner(m)).toBe(1)
  })

  test('isOver needs the target reached and a leader', () => {
    let m = start({ ...teams, bonus: false, target: 6 })
    m = turn(m, 50, 60) // 2–0
    m = turn(m, 50, 50) // 2–4
    m = turn(m, 50, 50) // 6–4 → over
    expect(isOver(m)).toBe(true)
    const tied = { ...m, scores: [6, 6] as [number, number] }
    expect(isOver(tied)).toBe(false)
    expect(winner(tied)).toBeUndefined()
  })

  test('rounds mode ends after both teams play every round, draws allowed', () => {
    let m = start({ ...teams, goal: 'rounds', target: 2, bonus: false })
    for (let i = 0; i < 3; i++) {
      m = turn(m, 50, 50)
      expect(m.phase).toBe('clue')
    }
    m = turn(m, 50, 50)
    expect(m.phase).toBe('reveal')
    expect(m.scores).toEqual([8, 8])
    expect(winner(m)).toBeUndefined()
    expect(reducer(m, { type: 'next' }).phase).toBe('results')
  })
})

describe('co-op', () => {
  test('everyone plays 7 cards, clue-givers rotate, and points add up', () => {
    let m = start(coop)
    const needles = [50, 53, 57, 62, 63, 50, 0]
    const expected = [4, 4, 3, 2, 0, 4, 0]
    const givers: string[] = []
    for (const needle of needles) {
      givers.push(turnInfo(m).giver)
      m = turn(m, needle, 50)
    }
    expect(givers).toEqual(['Ana', 'Ben', 'Cris', 'Ana', 'Ben', 'Cris', 'Ana'])
    expect(m.rounds.map(r => r.points)).toEqual(expected)
    expect(m.rounds).toHaveLength(coopCards)
    expect(m.scores[0]).toBe(17)
    expect(m.rounds.every(r => r.bonus === 0 && r.call === null)).toBe(true)
    expect(isOver(m)).toBe(true)
    expect(reducer(m, { type: 'next', card, target: 1 }).phase).toBe('results')
  })

  test('the total maps to a rating', () => {
    expect(maxCoopScore).toBe(28)
    expect(rating(28).title).toBe('Spot on!')
    expect(rating(25).title).toBe('Spot on!')
    expect(rating(24).title).toBe('In sync!')
    expect(rating(13).title).toBe('Good enough')
    expect(rating(7).title).toBe('Way off')
    expect(rating(0).title).toBe('Completely lost')
  })
})

describe('reducer guards', () => {
  test('a match needs a card and a target from 0 to 100', () => {
    const fresh = newMatch(teams)
    expect(reducer(fresh, { type: 'start', card, target: 101 })).toBe(fresh)
    expect(reducer(fresh, { type: 'start', card, target: 2.5 })).toBe(fresh)
    expect(reducer(fresh, { type: 'start', card: ['', 'Hot'], target: 2 })).toBe(fresh)
    const bad = newMatch({ ...teams, teams: [{ name: 'A', players: ['Ana'] }, teams.teams[1]] })
    expect(reducer(bad, { type: 'start', card, target: 2 })).toBe(bad)
  })

  test('the needle is clamped and swaps keep the clue-giver', () => {
    const m = start(teams, 30)
    const swapped = reducer(m, { type: 'swap', card: ['Soft', 'Hard'], target: 70 })
    expect(swapped).toMatchObject({ phase: 'clue', turn: 0, card: ['Soft', 'Hard'], target: 70 })
    const locked = play(swapped, { type: 'clued' }, { type: 'lock', needle: 140 })
    expect(locked.needle).toBe(100)
    expect(reducer(locked, { type: 'swap', card, target: 1 })).toBe(locked)
  })
})

describe('dial geometry', () => {
  test('values map to angles across the half circle and back', () => {
    expect(valueToAngle(0)).toBe(180)
    expect(valueToAngle(50)).toBe(90)
    expect(valueToAngle(100)).toBe(0)
    expect(valueToAngle(-20)).toBe(180)
    for (let v = 0; v <= 100; v++) expect(angleToValue(valueToAngle(v))).toBe(v)
  })

  test('points on the face map to the value under them', () => {
    const { cx, cy, r } = dial
    expect(pointToValue(cx - r, cy)).toBe(0)
    expect(pointToValue(cx, cy - r)).toBe(50)
    expect(pointToValue(cx + r, cy - .001)).toBe(100)
    for (const v of [0, 7, 25, 50, 63, 99, 100]) {
      for (const radius of [20, 60, r, r + 30]) {
        const p = valueToPoint(v, radius)
        expect(pointToValue(p.x, p.y)).toBe(v)
      }
    }
    // Below the hub, a drag snaps to the nearer end.
    expect(pointToValue(cx - 5, cy + 20)).toBe(0)
    expect(pointToValue(cx + 5, cy + 20)).toBe(100)
  })

  test('targets are whole numbers from 0 to 100 and replayable', () => {
    const a = seeded(9)
    const b = seeded(9)
    const draws = Array.from({ length: 500 }, () => drawTarget(a))
    expect(draws).toEqual(Array.from({ length: 500 }, () => drawTarget(b)))
    expect(draws.every(t => Number.isInteger(t) && t >= 0 && t <= 100)).toBe(true)
    expect(drawTarget(() => 0)).toBe(0)
    expect(drawTarget(() => .99999)).toBe(100)
  })
})

describe('content and packs', () => {
  const all = spectrumPacks.flatMap(p => p.spectra)

  test('about 150 unique spectra, with dark humor and 18+ packs', () => {
    expect(all.length).toBeGreaterThanOrEqual(145)
    expect(new Set(all.map(spectrumId)).size).toBe(all.length)
    expect(all.every(([l, r]) => l.trim() && r.trim() && l !== r)).toBe(true)
    expect(spectrumPacks.find(p => p.id === 'barkada')!.spectra.length).toBeGreaterThanOrEqual(30)
    expect(spectrumPacks.filter(p => p.audience === 'adult').length).toBe(1)
  })

  test('18+ packs only appear when the gate is on', () => {
    expect(visiblePacks(false).some(p => p.audience === 'adult')).toBe(false)
    expect(visiblePacks(true).some(p => p.audience === 'adult')).toBe(true)
    const withAdult = { ...teams, packs: spectrumPacks.map(p => p.id) }
    expect(activePacks(withAdult, false).map(p => p.id)).not.toContain('after-dark')
    expect(activePacks(withAdult, true).map(p => p.id)).toContain('after-dark')
    expect(activePacks({ ...teams, packs: ['after-dark'] }, false)).toEqual([])
    // A new setup includes it, so turning the gate on is enough to play it.
    expect(activePacks(initialSettings, false).map(p => p.id)).not.toContain('after-dark')
    expect(activePacks(initialSettings, true).map(p => p.id)).toContain('after-dark')
  })

  test('draws never repeat a card until its pack runs out', () => {
    const pack = spectrumPacks.find(p => p.id === 'barkada')!
    const random = seeded(4)
    const seen = Array.from({ length: pack.spectra.length }, () => spectrumId(drawSpectrum([pack], random)!))
    expect(new Set(seen).size).toBe(pack.spectra.length)
    expect(readHistory(historyKey(pack.id))).toHaveLength(pack.spectra.length)
    const last = pack.spectra.find(s => spectrumId(s) === seen.at(-1))!
    expect(spectrumId(drawSpectrum([pack], random, last)!)).not.toBe(seen.at(-1))
    expect(readHistory(historyKey(pack.id))).toHaveLength(1)
  })

  test('deal draws a card and a target together', () => {
    const dealt = deal(visiblePacks(false), seeded(2))!
    expect(all.map(spectrumId)).toContain(spectrumId(dealt.card))
    expect(dealt.target).toBeGreaterThanOrEqual(0)
    expect(deal([])).toBeUndefined()
  })
})

describe('saved settings', () => {
  test('saved setups load, broken ones fall back', () => {
    localStorage.setItem(storageKey, JSON.stringify({ ...coop, packs: ['barkada', 'pinoy'] }))
    expect(loadSettings()).toMatchObject({ mode: 'coop', players: coop.players, packs: ['barkada'] })
    localStorage.setItem(storageKey, JSON.stringify({ ...teams, teams: 'nope' }))
    expect(loadSettings()).toEqual(initialSettings)
    expect(settingsError(initialSettings)).toBe('')
    expect(settingsError({ ...coop, players: ['Solo'] })).toMatch(/2 to 12/)
  })
})
