import { useEffect, useState } from 'react'
import { Phase, type Game } from '../logic/types'
import { Ghost } from '../../../shared/ui/Background'
import { Button, Icon } from '../../../shared/ui/UI'

interface Props {
  game: Game
  next: () => void
  vote: (id: number) => void
  record: (id: number | null) => void
  switchVoting: () => void
}

export function Voting({ game, next, vote, record, switchVoting }: Props) {
  const { phase, active, turn, settings: { names } } = game
  const [choice, setChoice] = useState<number | 'tie' | null>(null)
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
    {turn === 0 && <Button className="text" onClick={switchVoting}><Icon name="users"/>Vote in person instead</Button>}
  </>
  const inPerson = phase === Phase.InPerson
  const candidates = inPerson ? active : active.filter(id => id !== voter)
  return <>
    <p className="eyebrow">{inPerson ? 'In-person vote' : names[voter] + '’s vote'}</p>
    <h1>{inPerson ? 'Who was voted out?' : 'Who do you suspect?'}</h1>
    {inPerson && <p>Choose the player with the most votes. A tie gives the imposters the win.</p>}
    <div className="choices">
      {candidates.map(id =>
        <Button key={id} className="secondary" aria-pressed={choice === id} onClick={() => setChoice(id)}>
          <Ghost id={id}/>{names[id]}
        </Button>)}
      {inPerson && <Button className="secondary" aria-pressed={choice === 'tie'} onClick={() => setChoice('tie')}>It’s a tie</Button>}
    </div>
    <Button className="primary" disabled={choice === null} onClick={() => {
      if (choice === null) return
      setChoice(null)
      if (inPerson) record(choice === 'tie' ? null : choice)
      else if (choice !== 'tie') vote(choice)
    }}>{inPerson ? 'Confirm result' : 'Vote and hide'}</Button>
    {inPerson && <Button className="text" onClick={switchVoting}><Icon name="lock"/>Vote on phone instead</Button>}
  </>
}
