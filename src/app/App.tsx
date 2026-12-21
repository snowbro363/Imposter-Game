import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { playSound, stopSounds } from '../shared/audio/sounds'
import { usePrefs } from '../shared/prefs'
import { Background } from '../shared/ui/Background'
import { Button, Icon, Modal } from '../shared/ui/UI'
import { GameChooser } from './GameChooser'
import { MusicPlayer } from './MusicPlayer'
import { games, gameIds } from './registry'
import { Stage } from './Stage'
import type { GameModule } from './types'
import { loadGame, useGameModule } from './useGameModule'
import { useRoute } from './useRoute'

interface Status { atSetup: boolean; finished: boolean }

/**
 * Mounts the open game. Keyed by game id in App, so each game's hooks run in a stable order and a
 * game's in-memory match ends when you leave it. Settings and session scores persist in storage.
 */
function GameHost({ module, paused, home, onStatus, registerSetup }: {
  module: GameModule; paused: boolean; home: () => void
  onStatus: (status: Status) => void; registerSetup: (toSetup: () => void) => void
}) {
  const controller = module.useGame({ paused, home })
  const { atSetup, finished } = controller
  useLayoutEffect(() => registerSetup(controller.toSetup))
  useLayoutEffect(() => onStatus({ atSetup, finished }), [atSetup, finished, onStatus])
  return <Stage screenKey={controller.screenKey} instantExit={controller.privateView}
    className={atSetup ? 'setup' : 'panel stage'}>
    {controller.screen}
  </Stage>
}

export function App() {
  const { muted, update } = usePrefs()
  const [route, navigate] = useRoute(gameIds)
  const game = games.find(g => g.id === route)
  const loading = useGameModule(game)
  const [status, setStatus] = useState<Status>({ atSetup: true, finished: false })
  const [modal, setModal] = useState<'rules' | 'quit' | 'games' | null>(null)
  const [music, setMusic] = useState(false)
  const toSetup = useRef<() => void>(() => {})
  const registerSetup = useCallback((fn: () => void) => {
    toSetup.current = fn
  }, [])
  const musicAction = music ? 'Stop music' : 'Play Littleroot Town on YouTube'
  const atSetup = !game || status.atSetup

  useEffect(() => {
    if (import.meta.env.MODE !== 'android') return
    function back(event: Event) {
      const dialog = document.querySelector('dialog[open]')
      if (dialog) dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
      else if (music) setMusic(false)
      else if (!game) return
      else if (atSetup || status.finished) navigate(null)
      else setModal('games')
      event.preventDefault()
    }
    window.addEventListener('party-back', back)
    return () => window.removeEventListener('party-back', back)
  }, [atSetup, game, music, navigate, status.finished])

  function showGames() {
    setModal(null)
    setStatus({ atSetup: true, finished: false })
    navigate(null)
  }
  function backToSetup() {
    setModal(null)
    toSetup.current()
  }

  return <>
    <Background/>
    <header>
      {game ? <Button className="help back-games" aria-label="Choose a game"
        onClick={() => status.atSetup || status.finished ? showGames() : setModal('games')}>
        <Icon name="arrow" size={18}/>Games
      </Button> : <div className="brand"><img src={import.meta.env.BASE_URL + 'ghost.svg'} alt=""/>PARTY GAMES</div>}
      <nav>
        {game && (status.atSetup
          ? <Button className="help instructions" aria-label="How to play" onClick={() => setModal('rules')}><Icon name="help"/><span>How to play</span></Button>
          : <Button className="help" onClick={() => setModal('quit')}>Exit game</Button>)}
        <Button className="sound music" aria-label={musicAction} title={musicAction}
          aria-expanded={music} onClick={() => setMusic(!music)}><Icon name="music"/></Button>
        <Button className="sound" aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'} onClick={() => {
          if (muted) playSound('turn', false)
          else stopSounds()
          update({ muted: !muted })
        }}><Icon name={muted ? 'mute' : 'sound'}/></Button>
      </nav>
    </header>
    {music && <MusicPlayer home={atSetup}/>}
    <main id="main" tabIndex={-1} className={game ? game.theme : 'lobby'}>
      {game ? loading && 'module' in loading
        ? <GameHost key={game.id} module={loading.module} paused={modal !== null} home={showGames}
          onStatus={setStatus} registerSetup={registerSetup}/>
        : <div className="panel stage" role="status">
          {loading ? <>
            <h1>Couldn’t load {game.name}</h1>
            <p>Check your connection and try again.</p>
            <Button className="primary" onClick={() => location.reload()}>Try again</Button>
          </> : <p>Loading {game.name}…</p>}
        </div>
        : <Stage screenKey="menu" instantExit={false} className="game-menu">
          <GameChooser games={games} preload={loadGame} choose={id => {
            playSound('tap', muted)
            navigate(id)
          }}/>
        </Stage>}
    </main>
    {modal === 'rules' && game && loading && 'module' in loading && <Modal title="How to play" close={() => setModal(null)}>
      <loading.module.Rules/>
      <Button className="primary" onClick={() => setModal(null)}>Got it</Button>
    </Modal>}
    {(modal === 'quit' || modal === 'games') && game &&
      <Modal title={modal === 'games' ? 'Leave this game?' : 'Back to setup?'} close={() => setModal(null)}>
        <p>{game.quitMessage}</p>
        <Button className="primary" onClick={modal === 'games' ? showGames : backToSetup}>
          {modal === 'games' ? 'Choose a game' : 'Back to setup'}
        </Button>
        <Button className="text" onClick={() => setModal(null)}>Cancel</Button>
      </Modal>}
  </>
}
