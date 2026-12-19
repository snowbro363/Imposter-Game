import { useEffect, useReducer, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Background } from './components/Background'
import { GameChooser, type GameName } from './components/GameChooser'
import { Charades, CharadesRules } from './components/Charades'
import { classicSettings, initialSettings } from './state/charades'
import { MusicPlayer } from './components/MusicPlayer'
import { Setup } from './components/Setup'
import { RevealFlow } from './components/RevealFlow'
import { DescribePhase } from './components/DescribePhase'
import { Discussion } from './components/Discussion'
import { Voting } from './components/Voting'
import { Elimination, Results } from './components/Results'
import { Button, Icon, Modal } from './components/UI'
import { dealRound, gameReducer, initialGame } from './state/gameReducer'
import { Phase, type Action } from './state/types'
import { loadSettings, useCharadesMatch, useLocalStorage } from './hooks/useLocalStorage'
import { playSound, stopSounds } from './utils/sounds'

export function App() {
  const [mode, setMode] = useState<GameName | null>(null)
  const [game, dispatch] = useReducer(gameReducer, undefined, () => initialGame(loadSettings()))
  const classic = useCharadesMatch(classicSettings)
  const reverse = useCharadesMatch(initialSettings)
  const [match, act] = mode === 'classic' ? classic : reverse
  const { phase, settings, turn } = game
  const [modal, setModal] = useState<'rules' | 'quit' | 'games' | null>(null)
  const [music, setMusic] = useState(false)
  const musicAction = music ? 'Stop music' : 'Play Littleroot Town on YouTube'
  const charades = mode === 'reverse' || mode === 'classic'
  const home = charades ? match.phase === 'setup' : phase === Phase.Setup
  const finished = charades ? match.phase === 'results' : phase === Phase.Results
  const blocked = useRef(0)
  const previousPhase = useRef(phase)
  const main = useRef<HTMLElement>(null)
  useLocalStorage(settings)
  const key = mode === null ? 'menu' : charades ? mode + '-' + match.phase : 'imposter-' + phase + '-' + turn
  useEffect(() => {
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [key])
  useEffect(() => {
    if (previousPhase.current === phase) return
    previousPhase.current = phase
    if (phase === Phase.Results && game.winner) playSound(game.winner, settings.muted)
    if (phase === Phase.Guess || phase === Phase.Elimination) playSound('suspense', settings.muted)
  }, [phase, game.winner, settings.muted])
  function send(action: Action) {
    if (Date.now() < blocked.current) return
    blocked.current = Date.now() + 350
    if (action.type === 'start') playSound('start', settings.muted)
    if (action.type === 'vote') playSound('vote', settings.muted)
    if (action.type === 'next') {
      if (phase === Phase.Reveal) playSound('hide', settings.muted)
      if (phase === Phase.Describe || phase === Phase.Elimination) playSound('turn', settings.muted)
      if (phase === Phase.Handoff) playSound('tap', settings.muted)
    }
    dispatch(action)
  }
  function next() {
    send({ type: 'next' })
  }
  function start() {
    send({ type: 'start', deal: dealRound(settings, game.deal) })
  }
  function setup() {
    setModal(null)
    if (charades) act({ type: 'setup' })
    else dispatch({ type: 'setup' })
  }
  function showGames() {
    setup()
    setMode(null)
    blocked.current = 0
  }
  function screen() {
    if (!mode) return <GameChooser choose={name => {
      playSound('tap', settings.muted)
      setMode(name)
    }}/>
    if (charades) return <Charades game={match} send={act} muted={settings.muted} exiting={modal !== null} home={showGames}/>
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
      case Phase.Results: return <Results game={game} start={start} setup={setup}/>
    }
  }
  const privateView = phase === Phase.Reveal || phase === Phase.Vote || match.phase === 'playing'
  const layout = !mode ? 'game-menu' : home ? 'setup' : 'panel stage'
  return <>
    <Background/>
    <header>
      {mode ? <Button className="help back-games" aria-label="Choose a game"
        onClick={() => home || finished ? showGames() : setModal('games')}>
        <Icon name="arrow" size={18}/>Games
      </Button> : <div className="brand"><img src={new URL('./ghost.svg', import.meta.url).href} alt=""/>PARTY GAMES</div>}
      <nav>
        {mode && (home ? <Button className="help instructions" aria-label="How to play" onClick={() => setModal('rules')}><Icon name="help"/><span>How to play</span></Button> :
          <Button className="help" onClick={() => setModal('quit')}>Exit game</Button>)}
        <Button className="sound music" aria-label={musicAction} title={musicAction}
          aria-expanded={music} onClick={() => setMusic(!music)}><Icon name="music"/></Button>
        <Button className="sound" aria-label={settings.muted ? 'Unmute sound effects' : 'Mute sound effects'} onClick={() => {
          if (settings.muted) playSound('turn', false)
          else stopSounds()
          dispatch({ type: 'sound' })
        }}><Icon name={settings.muted ? 'mute' : 'sound'}/></Button>
      </nav>
    </header>
    {music && <MusicPlayer home={home}/>}
    <main ref={main} tabIndex={-1} className={!mode ? 'lobby' : charades ? 'charades ' + mode : 'imposter'}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={key} initial={{ opacity: 0, y: 12, scale: .985 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, transition: { duration: privateView ? 0 : .1 } }}
          transition={{ duration: .22 }} className={layout}>
          {screen()}
        </motion.div>
      </AnimatePresence>
    </main>
    {modal === 'rules' && <Modal title="How to play" close={() => setModal(null)}>
      {charades ? <CharadesRules variant={mode}/> : <ol className="guide">
        <li><b>Pass one phone.</b> Each player privately flips their card. Crew members see the word. Imposters get only its category and a hint. Hide your card before passing.</li>
        <li><b>Give clues.</b> Follow the on-screen order. Each person says one clue per loop. Be convincing without giving away the word.</li>
        <li><b>Discuss and vote.</b> Vote privately on the phone or choose In person and enter the group’s result once. The person with the most votes is out. A tie gives imposters the win.</li>
        <li><b>Catch every imposter.</b> Each caught imposter can steal the win by guessing the word. A wrong elimination costs the crew the game unless you started with multiple imposters and at least two crew remain per active imposter.</li>
        <li><b>Still playing?</b> Remaining players discuss for one minute and vote again. Everyone on the winning team earns one point.</li>
      </ol>}
      <Button className="primary" onClick={() => setModal(null)}>Got it</Button>
    </Modal>}
    {(modal === 'quit' || modal === 'games') && <Modal title={modal === 'games' ? 'Leave this game?' : 'Back to setup?'} close={() => setModal(null)}>
      <p>{charades ? 'This match will end. Your team names and settings will stay.' :
        'Your settings and scores will stay. Any unfinished round will end.'}</p>
      <Button className="primary" onClick={modal === 'games' ? showGames : setup}>{modal === 'games' ? 'Choose a game' : 'Back to setup'}</Button>
      <Button className="text" onClick={() => setModal(null)}>Cancel</Button>
    </Modal>}
  </>
}
