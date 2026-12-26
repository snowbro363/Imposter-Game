import { useState } from 'react'
import { playSound } from '../../shared/audio/sounds'
import { usePrefs } from '../../shared/prefs'
import { Button, Icon } from '../../shared/ui/UI'
import { Board } from './Board'
import type { Props } from './CharacterDraft'
import { modeOf, rankName, slotsOf, slotValue, standings, universeOf, winners } from './logic'

const joinNames = (names: readonly string[]) =>
  names.length < 3 ? names.join(' and ') : names.slice(0, -1).join(', ') + ' and ' + names.at(-1)

/** Friends decide: every lineup side by side with no ratings, then tap who won. */
export function Verdict({ match, send }: Props) {
  const { muted } = usePrefs()
  const { settings: s } = match
  const [chosen, setChosen] = useState<number[]>([])
  return <>
    <p className="eyebrow">Friends decide</p>
    <h1>Whose {s.mode === 'team' ? 'team' : 'hero'} is best?</h1>
    <p>Everyone gets a turn to defend theirs. Then vote and tap the winner. Tap more than one for a tie.</p>
    <div className="cd-lineups">
      {s.players.map((name, i) => <section key={i} className={chosen.includes(i) ? 'won' : ''}>
        <Button className="secondary" aria-pressed={chosen.includes(i)} onClick={() => {
          playSound('tap', muted)
          setChosen(chosen.includes(i) ? chosen.filter(p => p !== i) : [...chosen, i])
        }}>{chosen.includes(i) && <Icon name="check"/>}{name}</Button>
        <Board mode={s.mode} universe={universeOf(s)} board={match.boards[i]!}/>
      </section>)}
    </div>
    <Button className="primary" disabled={!chosen.length} onClick={() => {
      playSound('crew', muted)
      send({ type: 'crown', players: chosen })
    }}>Crown the winner</Button>
  </>
}

export function Results({ match, send, home, again }: Props & { again: () => void }) {
  const { settings: s } = match
  const universe = universeOf(s)
  const table = standings(match)
  const won = winners(match, table)
  const solo = s.players.length === 1
  const lineups = s.mode === 'build' || s.mode === 'team'
  const slots = slotsOf(s.mode)
  // The best rating anyone has in each slot.
  const highs = slots.map((slot, i) => Math.max(...table.map(r => r.lineup[i] ? slotValue(r.lineup[i], slot) : 0)))
  const ratingsPick = table.filter(r => r.score === table[0]!.score).map(r => s.players[r.player]!)
  const disagree = match.crowned.length > 0 && !match.crowned.includes(table[0]!.player)
  const heading = solo ? (lineups ? rankName(table[0]!.score, table[0]!.max) + ' hero' : table[0]!.score + ' points')
    : !won.length ? 'Nobody scored' : joinNames(won.map(i => s.players[i]!)) + (won.length > 1 ? ' tie!' : ' wins!')
  return <>
    {won.length > 0 && <div className="confetti" aria-hidden="true">
      {Array.from({ length: 40 }, (_, i) => <i key={i} style={{ left: i * 61.8 % 100 + '%', animationDelay: i % 9 * .13 + 's' }}/>)}
    </div>}
    <p className="eyebrow">{modeOf(s.mode).name} · Results</p>
    <h1>{heading}</h1>
    {match.crowned.length > 0 && <p>{disagree ? `The ratings would have picked ${joinNames(ratingsPick)}.` : 'The ratings agree with you.'}</p>}
    <div className="cd-lineups">
      {table.map(row => <section key={row.player} className={won.includes(row.player) ? 'won' : ''}>
        <div className="cd-total">
          <b>{s.players[row.player]}</b>
          <span><b>{row.score}</b> / {row.max}{s.mode === 'versus' && ' won'}</span>
        </div>
        {lineups && <>
          <Board mode={s.mode} universe={universe} board={match.boards[row.player]!} values
            tops={solo ? undefined : new Set(slots.flatMap((slot, i) => slotValue(row.lineup[i]!, slot) === highs[i] ? [i] : []))}/>
          <p className="note">
            {rankName(row.score, row.max)}.{' '}
            {row.chemistry && `${row.chemistry.team} ×${row.chemistry.count}: +${row.chemistry.bonus}. `}
            {row.best > row.score ? `The same characters could have made ${row.best}.` : 'Every character in the perfect slot!'}
          </p>
        </>}
      </section>)}
    </div>
    <Button className="primary" onClick={again}><Icon name="loop"/>Play again</Button>
    <Button className="text" onClick={() => send({ type: 'setup' })}>Change setup</Button>
    <Button className="text" onClick={home}>Choose a game</Button>
  </>
}
