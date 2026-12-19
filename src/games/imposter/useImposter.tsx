import { useEffect, useReducer, useRef } from 'react'
import type { GameContext, GameController } from '../../app/types'
import { playSound } from '../../shared/audio/sounds'
import { loadPersisted, useSaveEffect } from '../../shared/hooks/usePersisted'
import { usePrefs } from '../../shared/prefs'
import { DescribePhase } from './components/DescribePhase'
import { Discussion } from './components/Discussion'
import { RevealFlow } from './components/RevealFlow'
import { Elimination, Results } from './components/Results'
import { Setup } from './components/Setup'
import { Voting } from './components/Voting'
import { dealRound, defaults, emptyScore, gameReducer, initialGame, validate } from './logic/reducer'
import { Phase, type Action, type Score, type Settings } from './logic/types'

const settingsKey = 'imposter.settings.v1'
const sessionKey = 'imposter.session.v1'

export function loadSettings(): Settings {
  return loadPersisted(settingsKey, defaults, saved => {
    if (typeof saved !== 'object' || saved === null) return undefined
    // Older saves predate the voting preference and still carry the old sound flag.
    const { names, categories, minutes, loops, imposters, inPerson } = { ...defaults, ...saved } as Settings
    const settings = { names, categories, minutes, loops, imposters, inPerson }
    return validate(settings) ? undefined : settings
  })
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
    if (phase === Phase.Guess || phase === Phase.Elimination) playSound('suspense', muted)
  }, [phase, game.winner, muted])

  function send(action: Action) {
    // Swallow accidental double taps while a screen animates out.
    if (Date.now() < blocked.current || paused) return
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
  const start = () => send({ type: 'start', deal: dealRound(settings, game.deal) })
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
      case Phase.Count: return <Voting game={game} next={next} vote={target => send({ type: 'vote', target })}
        record={target => send({ type: 'inPersonResult', target })} switchVoting={() => send({ type: 'switchVoting' })}/>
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
