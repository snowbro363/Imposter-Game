import type { Game } from '../logic/types'
import { useWakeLock } from '../../../shared/hooks/useWakeLock'
import { Timer } from '../../../shared/ui/Timer'
import { usePrefs } from '../../../shared/prefs'

export function Discussion({ game, next }: { game: Game; next: () => void }) {
  useWakeLock()
  const { muted } = usePrefs()
  return <>
    {/* A revote follows its tied vote without a new discussion. */}
    <p className="eyebrow">Discussion {game.ballots.filter(b => !b.revote).length + 1}</p>
    <h1>Who’s bluffing?</h1>
    <p>{game.settings.inPerson ? 'Vote in person, then enter the group’s decision when discussion ends.' :
      'Compare clues and make your case before voting.'}</p>
    <Timer seconds={game.ballots.length ? 60 : Number(game.settings.minutes)*60} muted={muted} end={next}/>
  </>
}
