import { describe, expect, test } from 'vitest'
import { draftQuestions } from '../../../src/content/prompts/draft-questions'
import { universes } from '../../../src/content/universes'
import { statIds, type Tier } from '../../../src/content/universes/types'
import { bestLineup, characterOf, chemistry, currentPlayer, drawOffer, initialSettings, makePlan, newMatch, pairUp, rankingScore,
  reducer, settingsError, slotsOf, slotValue, standings, universeOf, winners, type Match, type Settings } from '../../../src/games/character-draft/logic'
import { seeded, type Random } from '../../../src/shared/lib/rng'

const names = (n: number) => Array.from({ length: n }, (_, i) => 'P' + i)
const setup = (patch: Partial<Settings>): Settings => ({ ...initialSettings, players: names(4), ...patch })
const begin = (s: Settings, random: Random) => reducer(newMatch(s), { type: 'start', plan: makePlan(s, draftQuestions, random) })

/** Play to the end, placing at random. `check` runs on every offer. */
function playOut(s: Settings, random: Random, check?: (match: Match, ids: string[]) => void) {
  let match = begin(s, random)
  for (let guard = 0; match.phase !== 'results' && guard < 2000; guard++) {
    if (match.phase === 'roll') {
      const ids = drawOffer(match, random)
      check?.(match, ids)
      match = reducer(match, { type: 'offer', ids })
    } else if (match.phase === 'place') {
      const slot = match.boards[currentPlayer(match)]!.indexOf(null)
      match = reducer(match, { type: 'place', id: match.offer[0]!, slot })
    } else if (match.phase === 'debate') match = reducer(match, { type: 'judge', winner: random() < .5 ? 0 : 1 })
    else if (match.phase === 'verdict') match = reducer(match, { type: 'crown', players: [1] })
    else match = reducer(match, { type: 'next' })
  }
  return match
}

describe('rosters', () => {
  test.each(universes)('$name is complete and valid', universe => {
    const { characters, teams } = universe
    expect(new Set(characters.map(c => c.id)).size).toBe(characters.length)
    expect(new Set(characters.map(c => c.name)).size).toBe(characters.length)
    for (const c of characters) {
      expect(c.name && c.blurb, c.id).toBeTruthy()
      for (const value of [c.overall, ...statIds.map(id => c.stats[id])]) {
        expect(Number.isInteger(value) && value >= 1 && value <= 100, c.name).toBe(true)
      }
      expect(c.teams.length && c.teams.every(id => id in teams), c.name).toBeTruthy()
    }
    // Enough of each tier for a full table of eight.
    const count = (tier: Tier) => characters.filter(c => c.tier === tier).length
    for (const tier of ['S', 'A', 'B', 'C'] as const) expect(count(tier)).toBeGreaterThanOrEqual(20)
  })
})

describe('draws', () => {
  test('no character is ever offered twice while on a board', () => {
    for (const mode of ['build', 'team', 'ranking'] as const) for (const pick of ['one', 'three'] as const) for (const luck of ['balanced', 'random'] as const) {
      playOut(setup({ mode, pick, luck, players: names(8), rankings: 3 }), seeded(7), (match, ids) => {
        expect(new Set(ids).size).toBe(ids.length)
        for (const id of ids) expect(match.boards.flat()).not.toContain(id)
      })
    }
  })

  test('balanced luck deals everyone the same mix', () => {
    for (let seed = 0; seed < 40; seed++) {
      const s = setup({ mode: 'build', players: names(8) })
      const match = playOut(s, seeded(seed))
      const mixes = match.boards.map(b => b.map(id => characterOf(universeOf(s), id!).tier).sort().join(''))
      expect(new Set(mixes)).toEqual(new Set(['AABBCS']))
    }
  })

  test('random luck gives every character a similar chance', () => {
    const random = seeded(11)
    const s = setup({ luck: 'random' })
    const match = begin(s, random)
    const counts = new Map<string, number>()
    const { characters } = universeOf(s)
    const each = 100
    for (let i = 0; i < characters.length * each; i++) {
      const [id] = drawOffer(match, random)
      counts.set(id!, (counts.get(id!) ?? 0) + 1)
    }
    expect(counts.size).toBe(characters.length)
    // Five standard deviations around the expected count.
    for (const n of counts.values()) expect(Math.abs(n - each)).toBeLessThan(5 * Math.sqrt(each))
  })

  test('recently seen characters come up less', () => {
    const random = seeded(3)
    const s = setup({ luck: 'random' })
    const match = begin(s, random)
    const recent = universeOf(s).characters.slice(0, 45).map(c => c.id)
    let stale = 0
    for (let i = 0; i < 3000; i++) if (recent.includes(drawOffer(match, random, recent)[0]!)) stale++
    // 45 of 137 would be 33% with equal odds.
    expect(stale / 3000).toBeLessThan(.2)
    expect(stale).toBeGreaterThan(0)
  })

  test('a re-roll never brings back what was turned down', () => {
    const random = seeded(5)
    for (let i = 0; i < 200; i++) {
      let match = begin(setup({ pick: 'three' }), random)
      const first = drawOffer(match, random)
      match = reducer(reducer(match, { type: 'offer', ids: first }), { type: 'reroll' })
      expect(match.phase).toBe('roll')
      for (const id of drawOffer(match, random)) expect(first).not.toContain(id)
    }
  })

  test('match-ups are close in power', () => {
    const random = seeded(9)
    const s = setup({ mode: 'versus' })
    const match = begin(s, random)
    let gap = 0
    for (let i = 0; i < 1000; i++) {
      const [a, b] = drawOffer(match, random).map(id => characterOf(universeOf(s), id))
      expect(a).not.toBe(b)
      gap += Math.abs(a!.overall - b!.overall)
    }
    expect(gap / 1000).toBeLessThan(10)
  })

  test('a blind ranking never has near-ties', () => {
    const s = setup({ mode: 'ranking', rankings: 3 })
    const match = playOut(s, seeded(21))
    const topic = match.topics.at(-1)!
    for (const board of match.boards) {
      const values = board.map(id => characterOf(universeOf(s), id!)).map(c => topic === 'overall' ? c.overall : c.stats[topic]).sort((a, b) => a - b)
      values.slice(1).forEach((v, i) => expect(v - values[i]!).toBeGreaterThanOrEqual(4))
    }
  })
})

describe('turns', () => {
  test('build and team use snake order', () => {
    const { order } = makePlan(setup({ mode: 'team', players: names(3) }), draftQuestions, seeded(1))
    expect(order).toHaveLength(15)
    expect(order.slice(3, 6)).toEqual(order.slice(0, 3).reverse())
    expect(order.slice(6, 9)).toEqual(order.slice(0, 3))
  })

  test.each([3, 4, 5, 8])('with %i players everyone argues about equally often', players => {
    for (let seed = 0; seed < 20; seed++) {
      const pairs = pairUp(players, 15, seeded(seed))
      const played = names(players).map((_, i) => pairs.filter(p => p.includes(i)).length)
      expect(Math.max(...played) - Math.min(...played)).toBeLessThanOrEqual(1)
      expect(pairs.every(([a, b]) => a !== b)).toBe(true)
    }
  })

  test('a filled slot, a stranger or a missing re-roll changes nothing', () => {
    const random = seeded(2)
    let match = begin(setup({ players: ['Solo'], rerolls: 0 }), random)
    match = reducer(match, { type: 'offer', ids: drawOffer(match, random) })
    expect(reducer(match, { type: 'reroll' })).toBe(match)
    expect(reducer(match, { type: 'place', id: 'nobody', slot: 0 })).toBe(match)
    match = reducer(reducer(match, { type: 'place', id: match.offer[0]!, slot: 2 }), { type: 'next' })
    match = reducer(match, { type: 'offer', ids: drawOffer(match, random) })
    expect(reducer(match, { type: 'place', id: match.offer[0]!, slot: 2 })).toBe(match)
  })
})

describe('scoring', () => {
  const marvel = universes[0]!
  const by = (name: string) => marvel.characters.find(c => c.name === name)!

  test('slot weights add up to one', () => {
    for (const mode of ['build', 'team'] as const) for (const slot of slotsOf(mode)) {
      expect(Object.values(slot.weights).reduce((a, b) => a + b, 0)).toBeCloseTo(1)
    }
  })

  test('the best lineup beats a bad one', () => {
    const slots = slotsOf('build')
    const cast = ['Professor X', 'Hulk', 'Quicksilver', 'Colossus', 'Scarlet Witch', 'Shang-Chi'].map(by)
    const { lineup, total } = bestLineup(cast, slots)
    expect(lineup.map(c => c.name)).toEqual(['Hulk', 'Quicksilver', 'Professor X', 'Colossus', 'Scarlet Witch', 'Shang-Chi'])
    expect(total).toBeGreaterThan(cast.reduce((sum, c, i) => sum + slotValue(c, slots[i]!), 0))
  })

  test('chemistry counts the biggest shared team', () => {
    expect(chemistry(marvel, ['Storm', 'Cyclops', 'Gambit', 'Thor'].map(by))).toEqual({ team: 'X-Men', count: 3, bonus: 10 })
    expect(chemistry(marvel, ['Storm', 'Punisher'].map(by))).toBeNull()
  })

  test('ranking scores by pairs in the right order', () => {
    const right = ['Galactus', 'Thor', 'Spider-Man', 'Hawkeye', 'Bob, Agent of Hydra'].map(by)
    expect(rankingScore(right, 'overall')).toBe(100)
    expect(rankingScore([...right].reverse(), 'overall')).toBe(0)
    expect(rankingScore([right[1]!, right[0]!, ...right.slice(2)], 'overall')).toBe(90)
  })
})

describe('whole matches', () => {
  test.each(universes)('a full table can play every mode with $name', universe => {
    for (const mode of ['build', 'team', 'versus', 'ranking'] as const) {
      const match = playOut(setup({ mode, universe: universe.id, players: names(8), pick: 'three', rankings: 3 }), seeded(6))
      expect(match.phase).toBe('results')
      for (const id of match.boards.flat()) expect(universe.characters.some(c => c.id === id)).toBe(true)
    }
  })

  test.each(['build', 'team', 'versus', 'ranking'] as const)('%s reaches results with a winner', mode => {
    const match = playOut(setup({ mode, rankings: 2 }), seeded(4))
    expect(match.phase).toBe('results')
    const table = standings(match)
    expect(table).toHaveLength(4)
    expect(winners(match, table)).toContain(table[0]!.player)
    for (const row of table) {
      expect(row.best).toBeGreaterThanOrEqual(row.score)
      if (mode !== 'team') expect(row.score).toBeLessThanOrEqual(row.max)
    }
  })

  test('friends can overrule the ratings, but not in a solo game', () => {
    const match = playOut(setup({ judge: 'friends' }), seeded(4))
    expect(winners(match)).toEqual([1])
    expect(playOut(setup({ judge: 'friends', players: ['Solo'] }), seeded(4)).crowned).toEqual([])
  })

  test('settings are checked per mode', () => {
    expect(settingsError(setup({ mode: 'versus', players: names(2) }))).toMatch(/at least 3/)
    expect(settingsError(setup({ mode: 'build', players: names(1) }))).toBe('')
    expect(settingsError(setup({ players: ['Ana', 'ana '] }))).toMatch(/different/)
  })

  test('placing well matters more than luck', () => {
    // With balanced luck, a smart placer should nearly always beat someone placing at random.
    const random = seeded(8)
    const s = setup({ mode: 'build', players: names(2) })
    let smart = 0
    const games = 150
    for (let g = 0; g < games; g++) {
      let match = begin(s, random)
      while (match.phase !== 'results') {
        if (match.phase === 'roll') match = reducer(match, { type: 'offer', ids: drawOffer(match, random) })
        else if (match.phase === 'place') {
          const player = currentPlayer(match)
          const c = characterOf(universeOf(s), match.offer[0]!)
          const open = match.boards[player]!.flatMap((id, i) => id === null ? [i] : [])
          const slot = player === 0
            ? open.reduce((a, b) => slotValue(c, slotsOf('build')[b]!) > slotValue(c, slotsOf('build')[a]!) ? b : a)
            : open[Math.floor(random() * open.length)]!
          match = reducer(match, { type: 'place', id: c.id, slot })
        } else match = reducer(match, { type: 'next' })
      }
      if (winners(match).includes(0)) smart++
    }
    expect(smart / games).toBeGreaterThan(.85)
  })
})
