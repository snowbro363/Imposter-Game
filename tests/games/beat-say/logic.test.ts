import { describe, expect, test } from 'vitest'
import { beatGrids, beatSets, type BeatGrid } from '../../../src/content/prompts/beat-say'
import { drawGrid, gridsFor, historyKey, poolLevel } from '../../../src/games/beat-say/grids'
import { bpmFor, cellCount, countIn, cueAt, finalBeat, initialSettings, levels, litCell, maxLevel, newMatch, reducer,
  roster, settingsError, winners, type Action, type Match, type Settings } from '../../../src/games/beat-say/logic'
import { loadSettings, storageKey } from '../../../src/games/beat-say/useSaktoBeat'
import { beatTimes } from '../../../src/shared/audio/scheduler'
import { readHistory } from '../../../src/shared/lib/bag'
import { seeded } from '../../../src/shared/lib/rng'

const settings: Settings = { ...initialSettings, players: ['Ana', 'Ben', 'Cris'] }
const grid = beatGrids[0]!
const play = (match: Match, ...actions: Action[]) => actions.reduce(reducer, match)
/** One full run for the current player: go, beat ends, group judges. */
const run = (nailed: boolean): Action[] => [{ type: 'go', grid }, { type: 'ran' }, { type: 'judge', nailed }]
const started = (s = settings) => play(newMatch(s), { type: 'start' })

describe('settings', () => {
  test('defaults are valid and use every picture set', () => {
    expect(settingsError(initialSettings)).toBe('')
    expect(initialSettings.sets).toEqual(beatSets.map(s => s.id))
  })

  test('players, names and sets are checked', () => {
    expect(settingsError({ ...settings, players: [] })).toMatch(/1 to 12/)
    expect(settingsError({ ...settings, players: Array.from({ length: 13 }, (_, i) => 'P' + i) })).toMatch(/1 to 12/)
    expect(settingsError({ ...settings, players: ['Ana', 'ana'] })).toMatch(/different/)
    expect(settingsError({ ...settings, players: ['Ana', ' '] })).toMatch(/name/)
    expect(settingsError({ ...settings, sets: [] })).toMatch(/picture set/)
    expect(settingsError({ ...settings, players: ['Solo'] })).toBe('')
  })

  test('solo practice plays only the first name and ignores the rest of the roster', () => {
    const solo = { ...settings, players: ['Ana', 'ana', ''], solo: true }
    expect(roster(solo)).toEqual(['Ana'])
    expect(settingsError(solo)).toBe('')
    expect(started(solo).best).toEqual([0])
  })

  test('the last setup is restored and unknown sets are dropped', () => {
    localStorage.setItem(storageKey, JSON.stringify({ ...settings, sets: ['pinoy', 'gone'], labels: false }))
    expect(loadSettings()).toMatchObject({ players: settings.players, sets: ['pinoy'], labels: false })
    localStorage.setItem(storageKey, JSON.stringify({ ...settings, players: [] }))
    expect(loadSettings()).toEqual(initialSettings)
  })
})

describe('levels', () => {
  test('six levels speed up from 90 to 140 BPM', () => {
    expect(levels.map(l => l.level)).toEqual([1, 2, 3, 4, 5, 6])
    expect(bpmFor(1)).toBe(90)
    expect(bpmFor(maxLevel)).toBe(140)
    for (let i = 1; i < levels.length; i++) expect(levels[i]!.bpm).toBeGreaterThan(levels[i - 1]!.bpm)
    expect(bpmFor(0)).toBe(90)
    expect(bpmFor(99)).toBe(140)
  })
})

describe('turns and judging', () => {
  test('a match starts at level 1 with the first player', () => {
    expect(play(newMatch({ ...settings, sets: [] }), { type: 'start' }).phase).toBe('setup')
    expect(started()).toMatchObject({ phase: 'ready', turn: 0, level: 1, best: [0, 0, 0], done: [false, false, false] })
  })

  test('a run needs a full grid, then the beat ends and the group judges', () => {
    let match = started()
    expect(play(match, { type: 'go', grid: { ...grid, cells: grid.cells.slice(0, 7) } }).phase).toBe('ready')
    expect(play(match, { type: 'judge', nailed: true })).toBe(match)
    match = play(match, { type: 'go', grid })
    expect(match).toMatchObject({ phase: 'play', grid, take: 1 })
    expect(play(match, { type: 'judge', nailed: true }).phase).toBe('play')
    match = play(match, { type: 'ran' })
    expect(match.phase).toBe('judge')
    // Run it back: same grid, fresh take, no score.
    const again = play(match, { type: 'retry' })
    expect(again).toMatchObject({ phase: 'play', grid, take: 2, runs: 0 })
  })

  test('Nailed it advances; everyone still in plays each level in roster order', () => {
    let match = play(started(), ...run(true))
    expect(match).toMatchObject({ phase: 'ready', turn: 1, level: 1, best: [1, 0, 0], last: { player: 0, nailed: true, level: 1 } })
    match = play(match, ...run(true), ...run(true))
    expect(match).toMatchObject({ phase: 'ready', turn: 0, level: 2, best: [1, 1, 1], runs: 3 })
  })

  test('Slipped ends that player’s run and later rounds skip them', () => {
    let match = play(started(), ...run(true), ...run(false), ...run(true))
    expect(match).toMatchObject({ turn: 0, level: 2, best: [1, 0, 1], done: [false, true, false] })
    match = play(match, ...run(true))
    expect(match.turn).toBe(2)
    match = play(match, ...run(false))
    expect(match).toMatchObject({ phase: 'ready', turn: 0, level: 3, best: [2, 0, 1] })
    match = play(match, ...run(false))
    expect(match.phase).toBe('results')
    expect(winners(match)).toEqual([0])
  })

  test('clearing the last level ends that player’s run at the top', () => {
    let match = started({ ...settings, players: ['Ana', 'Ben'] })
    for (let level = 1; level < maxLevel; level++) match = play(match, ...run(true), ...run(true))
    expect(match.level).toBe(maxLevel)
    match = play(match, ...run(true))
    expect(match).toMatchObject({ phase: 'ready', turn: 1, best: [6, 5], done: [true, false] })
    match = play(match, ...run(false))
    expect(match.phase).toBe('results')
    expect(winners(match)).toEqual([0])
  })

  test('ties share the win, and nobody wins when everyone slips on level 1', () => {
    const tie = play(started({ ...settings, players: ['Ana', 'Ben'] }), ...run(true), ...run(true), ...run(false), ...run(false))
    expect(tie.phase).toBe('results')
    expect(winners(tie)).toEqual([0, 1])
    const none = play(started({ ...settings, players: ['Ana', 'Ben'] }), ...run(false), ...run(false))
    expect(none.phase).toBe('results')
    expect(winners(none)).toEqual([])
  })

  test('solo practice climbs until a slip', () => {
    const match = play(started({ ...settings, solo: true }), ...run(true), ...run(true), ...run(false))
    expect(match).toMatchObject({ phase: 'results', best: [2] })
    expect(winners(match)).toEqual([0])
  })

  test('play again keeps settings and resets levels; setup returns to setup', () => {
    const over = play(started(), ...run(false), ...run(false), ...run(false))
    expect(play(over, { type: 'start' })).toMatchObject({ phase: 'ready', level: 1, best: [0, 0, 0], runs: 0 })
    expect(play(over, { type: 'setup' }).phase).toBe('setup')
  })
})

describe('beat timing', () => {
  // Beats as the scheduler would book them at 120 BPM, starting at 10 s.
  const times = beatTimes(10, 120, 10, 10 + .5 * (finalBeat + 1)).map(b => b.time)

  test('count-in, then one picture per beat, then done', () => {
    expect(times).toHaveLength(finalBeat + 1)
    expect(cueAt([], 50)).toEqual({ kind: 'wait' })
    expect(cueAt(times, 9.99)).toEqual({ kind: 'wait' })
    expect(cueAt(times, 10)).toEqual({ kind: 'count', beat: 0 })
    expect(cueAt(times, 11.9)).toEqual({ kind: 'count', beat: 3 })
    expect(cueAt(times, 12)).toEqual({ kind: 'cell', cell: 0 })
    expect(cueAt(times, 15.99)).toEqual({ kind: 'cell', cell: 7 })
    expect(cueAt(times, 16)).toEqual({ kind: 'done' })
  })

  test('the lit cell follows audio time, not when frames happen to run', () => {
    const lit = [12, 12.25, 12.5, 13.1, 14.49, 14.5, 15.5].map(t => litCell(times, t))
    expect(lit).toEqual([0, 0, 1, 2, 4, 5, 7])
    expect(litCell(times, 11)).toBe(-1)
    expect(litCell(times, 17)).toBe(-1)
  })

  test('only beats booked so far count, so a late booking never skips ahead', () => {
    const booked = times.slice(0, countIn + 2)
    expect(cueAt(booked, 100)).toEqual({ kind: 'cell', cell: 1 })
  })
})

describe('grids', () => {
  const flag = /[\u{1F1E6}-\u{1F1FF}]/u
  // A pictograph, or a keycap digit such as 3️⃣.
  const emoji = /^(\p{Extended_Pictographic}\uFE0F?|[0-9]\uFE0F\u20E3)$/u

  test('every grid has eight pictures with an emoji and a word', () => {
    expect(beatGrids.length).toBeGreaterThanOrEqual(60)
    for (const g of beatGrids) {
      expect(g.cells, g.id).toHaveLength(cellCount)
      for (const cell of g.cells) {
        expect(cell.emoji.trim(), g.id).not.toBe('')
        expect(emoji.test(cell.emoji), g.id + ' ' + cell.word).toBe(true)
        expect(flag.test(cell.emoji), g.id).toBe(false)
        expect(cell.word.trim(), g.id).not.toBe('')
      }
    }
  })

  test('ids are unique and each picture always has one name', () => {
    expect(new Set(beatGrids.map(g => g.id)).size).toBe(beatGrids.length)
    for (const set of beatSets) {
      const names = new Map<string, string>()
      for (const cell of beatGrids.filter(g => g.set === set.id).flatMap(g => g.cells)) {
        expect(names.get(cell.emoji) ?? cell.word, cell.emoji).toBe(cell.word)
        names.set(cell.emoji, cell.word)
      }
    }
  })

  test('every set has grids at every level, and pictures repeat within a grid', () => {
    for (const set of beatSets)
      for (const { level } of levels) expect(gridsFor(set.id, level).length, set.id + ' ' + level).toBeGreaterThanOrEqual(3)
    for (const g of beatGrids) expect(new Set(g.cells.map(c => c.word)).size, g.id).toBeLessThan(cellCount)
  })

  test('grids get trickier: more different pictures at higher levels', () => {
    const variety = (g: BeatGrid) => new Set(g.cells.map(c => c.word)).size
    const average = (level: number) => {
      const at = beatGrids.filter(g => g.level === level)
      return at.reduce((sum, g) => sum + variety(g), 0) / at.length
    }
    for (const g of beatGrids.filter(g => g.level === 1)) expect(variety(g), g.id).toBe(2)
    for (let level = 2; level <= maxLevel; level++) expect(average(level)).toBeGreaterThanOrEqual(average(level - 1))
    expect(average(maxLevel)).toBeGreaterThanOrEqual(4)
  })

  test('Pinoy pictures carry an English meaning for the answer key', () => {
    for (const cell of beatGrids.filter(g => g.set === 'pinoy').flatMap(g => g.cells)) expect(cell.en, cell.word).toBeTruthy()
    const words = beatGrids.filter(g => g.set === 'pinoy').flatMap(g => g.cells.map(c => c.word))
    expect(words).toEqual(expect.arrayContaining(['Mangga', 'Kanin', 'Manok']))
  })
})

describe('grid draws', () => {
  test('no grid repeats until its pool runs out, even across visits', () => {
    const random = seeded(7)
    const pool = gridsFor('classic', 3)
    const drawn = pool.map(() => drawGrid(['classic'], 3, random)!.id)
    expect(new Set(drawn).size).toBe(pool.length)
    expect(drawn.every(id => pool.some(g => g.id === id))).toBe(true)
    expect(readHistory(historyKey('classic', 3))).toHaveLength(pool.length)
    // The pool starts over, but never with the grid just played.
    const last = drawn[drawn.length - 1]!
    const next = drawGrid(['classic'], 3, random, last)!
    expect(next.id).not.toBe(last)
    expect(readHistory(historyKey('classic', 3))).toEqual([next.id])
  })

  test('two sets share a level without repeats, and levels keep separate histories', () => {
    const random = seeded(3)
    const pool = [...gridsFor('classic', 5), ...gridsFor('pinoy', 5)]
    const drawn = pool.map(() => drawGrid(['classic', 'pinoy'], 5, random)!)
    expect(new Set(drawn.map(g => g.id)).size).toBe(pool.length)
    expect(drawn.every(g => g.level === 5)).toBe(true)
    drawGrid(['classic', 'pinoy'], 1, random)
    expect(readHistory(historyKey('classic', 5)).length + readHistory(historyKey('pinoy', 5)).length).toBe(pool.length)
  })

  test('only the chosen sets are drawn', () => {
    const random = seeded(11)
    for (let i = 0; i < 8; i++) expect(drawGrid(['pinoy'], 4, random)!.set).toBe('pinoy')
    expect(poolLevel([], 3)).toBeUndefined()
    expect(drawGrid([], 3, random)).toBeUndefined()
  })
})
