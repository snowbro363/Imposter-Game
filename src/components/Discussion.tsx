import type { Game } from '../state/types'
import { useWakeLock } from '../hooks/useWakeLock'
import { Timer } from './Timer'

export function Discussion({ game, next }: { game: Game; next: () => void }) {
  useWakeLock()
  return <>
    <p className="eyebrow">Discussion {game.ballots.length + 1}</p>
    <h1>Who’s bluffing?</h1>
    <p>{game.settings.inPerson ? 'Vote in person, then enter the group’s decision when discussion ends.' :
      'Compare clues and make your case before voting.'}</p>
    <Timer seconds={game.ballots.length ? 60 : Number(game.settings.minutes)*60} muted={game.settings.muted} end={next}/>
  </>
}
