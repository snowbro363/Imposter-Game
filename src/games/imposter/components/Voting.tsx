import { useEffect, useState } from 'react'
import { candidates } from '../logic/reducer'
import { Phase, type Game } from '../logic/types'
import { Ghost } from '../../../shared/ui/Background'
import { Button, Icon } from '../../../shared/ui/UI'

interface Props {
  game: Game
  next: () => void
  vote: (id: number) => void
  record: (id: number | null, tied?: number[]) => void
  switchVoting: () => void
}

const list = (names: string[], ids: number[]) =>
  ids.length < 3 ? ids.map(id => names[id]).join(' and ') : ids.slice(0, -1).map(id => names[id]).join(', ') + ' and ' + names[ids.at(-1)!]

export function Voting({ game, next, vote, record, switchVoting }: Props) {
  const { phase, active, turn, revote, ballots, settings: { names, tieRule } } = game
  const [choice, setChoice] = useState<number | 'tie' | null>(null)
  const [tied, setTied] = useState<number[]>([])
  useEffect(() => {
    const clear = () => {
      setChoice(null)
      setTied([])
    }
    document.addEventListener('visibilitychange', clear)
    return () => document.removeEventListener('visibilitychange', clear)
  }, [])
  if (phase === Phase.Count) return <>
    <p className="eyebrow">{revote ? 'Revote complete' : 'Voting complete'}</p>
    <h1>Votes are in!</h1><p>Show the screen to everyone.</p>
    <Button className="primary" onClick={next}>Reveal results</Button>
  </>
  if (phase === Phase.Tie) {
    const last = ballots.at(-1)
    const top = last && 'counts' in last ? last.counts[revote![0]!] : undefined
    return <>
      <p className="eyebrow">Tie vote</p>
      <h1>It’s a tie!</h1>
      <p>{list(names, revote!)} tied{top !== undefined && ' with ' + top + (top === 1 ? ' vote' : ' votes') + ' each'}.
        Everyone votes once more, but only the tied players can be voted out. Another tie gives the imposters the win.</p>
      <Button className="primary" onClick={next}><Icon name="loop"/>Start revote</Button>
    </>
  }
  const prefix = revote ? 'Revote · ' : ''
  const voter = active[turn]!
  if (phase === Phase.Handoff) return <>
    <p className="eyebrow">{prefix}Voter {turn + 1} of {active.length}</p>
    <Ghost id={voter}/>
    <h1>Pass the phone to<br/><strong>{names[voter]}</strong></h1>
    <p>{turn > 0 ? 'Previous vote hidden. ' : ''}Keep your vote private.</p>
    <Button className="primary" onClick={next}><Icon name="lock"/>Ready to vote</Button>
    {turn === 0 && <Button className="text" onClick={switchVoting}><Icon name="users"/>Vote in person instead</Button>}
  </>
  const inPerson = phase === Phase.InPerson
  const options = inPerson ? candidates(game) : candidates(game).filter(id => id !== voter)
  // A first tie under the revote rule needs to know who tied, to limit the revote to them.
  const askTied = inPerson && choice === 'tie' && tieRule === 'revote' && !revote && options.length > 2
  const tieNote = revote || tieRule === 'imposters' ? 'A tie gives the imposters the win.'
    : 'A tie means one revote between the tied players.'
  return <>
    <p className="eyebrow">{prefix}{inPerson ? 'In-person vote' : names[voter] + '’s vote'}</p>
    <h1>{inPerson ? 'Who was voted out?' : 'Who do you suspect?'}</h1>
    {inPerson && <p>Choose the player with the most votes. {tieNote}</p>}
    {revote && !inPerson && <p>Only the tied players can be voted out.</p>}
    <div className="choices">
      {options.map(id =>
        <Button key={id} className="secondary" aria-pressed={choice === id} onClick={() => setChoice(id)}>
          <Ghost id={id}/>{names[id]}
        </Button>)}
      {inPerson && <Button className="secondary" aria-pressed={choice === 'tie'} onClick={() => setChoice('tie')}>It’s a tie</Button>}
    </div>
    {askTied && <fieldset className="tied">
      <legend>Who tied? Choose at least two.</legend>
      <div className="chips">
        {options.map(id => <Button key={id} className="chip" aria-pressed={tied.includes(id)}
          onClick={() => setTied(tied.includes(id) ? tied.filter(t => t !== id) : [...tied, id])}>
          {names[id]}{tied.includes(id) && <Icon name="check" size={16}/>}
        </Button>)}
      </div>
    </fieldset>}
    <Button className="primary" disabled={choice === null || (askTied && tied.length < 2)} onClick={() => {
      if (choice === null) return
      setChoice(null)
      setTied([])
      if (inPerson) record(choice === 'tie' ? null : choice, askTied ? tied : undefined)
      else if (choice !== 'tie') vote(choice)
    }}>{inPerson ? 'Confirm result' : 'Vote and hide'}</Button>
    {inPerson && <Button className="text" onClick={switchVoting}><Icon name="lock"/>Vote on phone instead</Button>}
  </>
}
