import { useEffect, useState } from 'react'
import { Phase, type Game } from '../state/types'
import { Ghost } from './Background'
import { Button, Icon } from './UI'

export function Voting({ game, next, vote }: { game: Game; next: () => void; vote: (id: number) => void }) {
  const { phase, active, turn, settings: { names } } = game
  const [choice, setChoice] = useState<number | null>(null)
  useEffect(() => {
    const clear = () => setChoice(null)
    document.addEventListener('visibilitychange', clear)
    return () => document.removeEventListener('visibilitychange', clear)
  }, [])
  if (phase === Phase.Count) return <>
    <p className="eyebrow">Voting complete</p>
    <h1>Votes are in!</h1><p>Show the screen to everyone.</p>
    <Button className="primary" onClick={next}>Reveal results</Button>
  </>
  const voter = active[turn]!
  if (phase === Phase.Handoff) return <>
    <p className="eyebrow">Voter {turn + 1} of {active.length}</p>
    <Ghost id={voter}/>
    <h1>Pass the phone to<br/><strong>{names[voter]}</strong></h1>
    <p>{turn > 0 ? 'Previous vote hidden. ' : ''}Keep your vote private.</p>
    <Button className="primary" onClick={next}><Icon name="lock"/>Ready to vote</Button>
  </>
  return <>
    <p className="eyebrow">{names[voter]}’s vote</p>
    <h1>Who do you suspect?</h1>
    <div className="choices">
      {active.filter(id => id !== voter).map(id =>
        <Button key={id} className="secondary" aria-pressed={choice === id} onClick={() => setChoice(id)}>
          <Ghost id={id}/>{names[id]}
        </Button>)}
    </div>
    <Button className="primary" disabled={choice === null} onClick={() => {
      if (choice !== null) {
        setChoice(null)
        vote(choice)
      }
    }}>Vote and hide</Button>
  </>
}
