import { useState } from 'react'
import { Phase, type Game } from '../logic/types'
import { Ghost } from '../../../shared/ui/Background'
import { Button, Icon } from '../../../shared/ui/UI'

export function Elimination({ game, next, guess }: { game: Game; next: () => void; guess: (s: string) => void }) {
  const [value, setValue] = useState('')
  const id = game.eliminated!
  const name = game.settings.names[id]
  const caught = game.outcome === 'caught'
  const ballot = game.ballots.at(-1)!
  return <>
    <p className="eyebrow">{ballot.revote ? 'Revote' : 'Voted out'} · {'counts' in ballot ? ballot.counts[id] + ' votes' : 'In person'}</p>
    <Ghost id={id} angry={caught}/>
    <h1>{name} {caught ? 'was an imposter!' : 'was on the crew!'}</h1>
    {game.phase === Phase.Guess ?
      <form onSubmit={e => { e.preventDefault(); if (value.trim()) guess(value) }}>
        <label htmlFor="guess">{name}, guess the secret word to steal the win. You get one try.</label>
        <input id="guess" value={value} maxLength={100} autoComplete="off" autoCorrect="off" spellCheck={false}
          placeholder="Your guess" onChange={e => setValue(e.target.value)}/>
        <Button className="primary" type="submit" disabled={!value.trim()}>Submit guess</Button>
        <Button className="text" onClick={() => guess('')}>Skip guess</Button>
      </form> :
      <><p>{caught && 'The guess missed. '}{name} is out. The remaining players have one minute to discuss before voting again.</p>
        <Button className="primary" onClick={next}>Start discussion</Button></>}
  </>
}

export function Results({ game, start, setup }: { game: Game; start: () => void; setup: () => void }) {
  const { winner, settings: { names }, deal, score, outcome, ballots } = game
  const crew = winner === 'crew'
  const title = crew ? 'Crew wins!' : deal.spies.length === 1 ? 'Imposter wins!' : 'Imposters win!'
  const out = names[game.eliminated ?? -1]
  const hasCounts = ballots.some(b => 'counts' in b)
  const revoted = ballots.at(-1)?.revote
  return <>
    <div className="confetti" aria-hidden="true">{Array.from({ length: 32 }, (_,i) =>
      <i key={i} style={{ left: (i*37%100)+'%', animationDelay: (i%9)*.08+'s' }}/>)}</div>
    <p className="eyebrow">Round {game.round} results</p>
    <h1>{title}</h1>
    <p>{outcome === 'tie' ? (revoted ? 'The revote ended in a tie too.' : 'The vote ended in a tie.') : outcome === 'stolen' ? out + ' guessed the word and stole the win!' :
      crew ? 'The crew caught every imposter.' : out + ' was a crew member.'}</p>
    <div className="answer">Secret word <b>{deal.secret.word}</b>
      <span>{deal.spies.length === 1 ? 'Imposter' : 'Imposters'} · {deal.spies.map(id => names[id]).join(', ')}</span>
    </div>
    <div className="score"><strong>Crew {score.crew}</strong> Session <strong>Imposters {score.imposters}</strong></div>
    {ballots.map((b, i) => 'inPerson' in b && <p className="note" key={i}>
      In-person {b.revote ? 'revote' : 'vote'} {i+1} · {b.inPerson !== null ? names[b.inPerson] + ' voted out'
        : b.tied ? 'Tie between ' + b.tied.map(id => names[id]).join(', ') : 'Tie'}
    </p>)}
    <table>
      <thead><tr><th>Player</th>{hasCounts && <th>Votes{ballots.length > 1 && ' by ballot'}</th>}<th>Points</th></tr></thead>
      <tbody>{names.map((name, id) => <tr key={id}>
        <th scope="row"><span><Ghost id={id} angry={deal.spies.includes(id)}/>{name}</span></th>
        {hasCounts && <td>{ballots.map(b => 'counts' in b ? b.counts[id] : '—').join(' / ')}</td>}
        <td>{score.points[name.toLowerCase()]}</td>
      </tr>)}</tbody>
    </table>
    <Button className="primary" onClick={start}><Icon name="loop"/>Play again</Button>
    <Button className="text" onClick={setup}>Back to setup</Button>
  </>
}
