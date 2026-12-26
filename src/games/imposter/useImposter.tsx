import { useEffect, useReducer, useRef } from 'react'
import type { GameContext, GameController } from '../../app/types'
import { categories as allCategories } from '../../content/words'
import { playSound } from '../../shared/audio/sounds'
import { loadPersisted, savePersisted, useSaveEffect } from '../../shared/hooks/usePersisted'
import { readHistory, writeHistory } from '../../shared/lib/bag'
import { usePrefs } from '../../shared/prefs'
import { DescribePhase } from './components/DescribePhase'
import { Discussion } from './components/Discussion'
import { RevealFlow } from './components/RevealFlow'
import { Elimination, Results } from './components/Results'
import { Setup } from './components/Setup'
import { Voting } from './components/Voting'
import {
  dealRound, defaults, emptyScore, gameReducer, historyKey, imposterMemory, initialGame, validate, type History,
} from './logic/reducer'
import { Phase, type Action, type Deal, type Score, type Settings } from './logic/types'

const settingsKey = 'imposter.settings.v1'
const sessionKey = 'imposter.session.v1'
const impostersKey = 'imposter.recent.v1'

export function loadSettings(): Settings {
  return loadPersisted(settingsKey, defaults, saved => {
    if (typeof saved !== 'object' || saved === null) return undefined
    // Older saves lack newer settings (voting, difficulty, hints, tie rule), so merge in the
    // defaults, and some still carry the old sound flag, so keep only known fields.
    const { names, categories, minutes, loops, imposters, inPerson, difficulty, hints, tieRule } =
      { ...defaults, ...saved } as Settings
    // Drop categories that no longer exist, so an old pick never costs someone their player list.
    const known = Array.isArray(categories) ? categories.filter(id => allCategories.some(c => c.id === id)) : []
    const settings = { names, categories: known.length ? known : defaults.categories, minutes, loops, imposters, inPerson,
      difficulty, hints, tieRule }
    return validate(settings) ? undefined : settings
  })
}

/** Recent imposters by trimmed lowercase name, one list per round, oldest first. */
export function loadRecentImposters(): string[][] {
  return loadPersisted<string[][]>(impostersKey, [], saved =>
    Array.isArray(saved) && saved.every(round => Array.isArray(round) && round.every(n => typeof n === 'string'))
      ? (saved as string[][]).slice(-imposterMemory) : undefined)
}

/** Read every history a deal needs, deal, then store the new histories. */
export function dealWithHistory(settings: Settings, previous?: Deal, random?: () => number): Deal {
  const history: History = {
    words: Object.fromEntries(settings.categories.map(id => [id, readHistory(historyKey(id))])),
    imposters: loadRecentImposters(),
  }
  const result = dealRound(settings, history, previous, random)
  for (const [id, used] of Object.entries(result.words)) writeHistory(historyKey(id), used)
  savePersisted(impostersKey, result.imposters)
  return result.deal
}

interface Session { score: Score; round: number }

function isSession(value: unknown): value is Session {
  if (typeof value !== 'object' || value === null) return false
  const { score, round } = value as Session
  return Number.isInteger(round) && typeof score === 'object' && score !== null &&
    typeof score.crew === 'number' && typeof score.imposters === 'number' && typeof score.points === 'object'
}

/** Session scores live in sessionStorage: they survive a refresh but not closing the tab. */
function loadSession(): Session {
  return loadPersisted<Session>(sessionKey, { score: emptyScore, round: 0 },
    saved => isSession(saved) ? saved : undefined, 'session')
}

export function useImposter({ paused }: GameContext): GameController {
  const { muted } = usePrefs()
  const [game, dispatch] = useReducer(gameReducer, undefined, () => {
    const { score, round } = loadSession()
    return initialGame(loadSettings(), score, round)
  })
  const { phase, settings, turn } = game
  const blocked = useRef(0)
  const previousPhase = useRef(phase)
  useSaveEffect(settingsKey, settings, !validate(settings))
  useSaveEffect(sessionKey, { score: game.score, round: game.round }, true, 'session')

  useEffect(() => {
    if (previousPhase.current === phase) return
    previousPhase.current = phase
    if (phase === Phase.Results && game.winner) playSound(game.winner, muted)
    if (phase === Phase.Guess || phase === Phase.Elimination || phase === Phase.Tie) playSound('suspense', muted)
  }, [phase, game.winner, muted])

  // Swallow accidental double taps while a screen animates out.
  const busy = () => Date.now() < blocked.current || paused
  function send(action: Action) {
    if (busy()) return
    blocked.current = Date.now() + 350
    if (action.type === 'start') playSound('start', muted)
    if (action.type === 'vote') playSound('vote', muted)
    if (action.type === 'next') {
      if (phase === Phase.Reveal) playSound('hide', muted)
      if (phase === Phase.Describe || phase === Phase.Elimination) playSound('turn', muted)
      if (phase === Phase.Handoff) playSound('tap', muted)
    }
    dispatch(action)
  }
  const next = () => send({ type: 'next' })
  const start = () => {
    // Check first so a swallowed tap does not use up a word or an imposter turn.
    if (!busy() && !validate(settings)) send({ type: 'start', deal: dealWithHistory(settings, game.deal) })
  }
  const toSetup = () => {
    blocked.current = 0
    dispatch({ type: 'setup' })
  }

  function screen() {
    switch (phase) {
      case Phase.Setup: return <Setup settings={settings} update={settings => dispatch({ type: 'configure', settings })} start={start}/>
      case Phase.Reveal: return <RevealFlow game={game} next={next}/>
      case Phase.Describe: return <DescribePhase game={game} next={next}/>
      case Phase.Discuss: return <Discussion game={game} next={next}/>
      case Phase.Handoff:
      case Phase.Vote:
      case Phase.InPerson:
      case Phase.Count:
      case Phase.Tie: return <Voting game={game} next={next} vote={target => send({ type: 'vote', target })}
        record={(target, tied) => send({ type: 'inPersonResult', target, ...(tied && { tied }) })} switchVoting={() => send({ type: 'switchVoting' })}/>
      case Phase.Guess:
      case Phase.Elimination: return <Elimination game={game} next={next} guess={value => send({ type: 'guess', value })}/>
      case Phase.Results: return <Results game={game} start={start} setup={toSetup}/>
    }
  }

  return {
    screen: screen(),
    screenKey: 'imposter-' + phase + '-' + turn,
    atSetup: phase === Phase.Setup,
    finished: phase === Phase.Results,
    privateView: phase === Phase.Reveal || phase === Phase.Vote,
    toSetup,
  }
}
