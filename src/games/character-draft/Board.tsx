import type { Character, Universe } from '../../content/universes/types'
import { Button } from '../../shared/ui/UI'
import { characterOf, slotHint, slotsOf, slotValue, type Mode } from './logic'
import { Portrait } from './Portrait'

const icons: Record<string, string> = {
  strength: '💪', speed: '⚡', intellect: '🧠', durability: '🛡️', powers: '✨', fighting: '🥊',
  captain: '🎖️', tank: '🛡️', powerhouse: '💥', speedster: '⚡', fighter: '🥊',
}

/** A lineup as a grid of slots. With `place`, the empty ones become buttons. */
export function Board({ mode, universe, board, values = false, last, tops, place, choosing }: {
  mode: Mode
  universe: Universe
  board: readonly (string | null)[]
  /** Show each slot's rating. */
  values?: boolean
  /** Slot to highlight. */
  last?: number
  /** Slots where this lineup has the best rating of anyone. */
  tops?: ReadonlySet<number>
  place?: (slot: number) => void
  /** Who is about to be placed, for the button names. */
  choosing?: Character
}) {
  const ranking = mode === 'ranking'
  return <ol className={'cd-board ' + mode}>
    {slotsOf(mode).map((slot, i) => {
      const id = board[i]
      const character = id ? characterOf(universe, id) : undefined
      if (character) return <li key={slot.id} className={'cd-slot filled' + (i === last ? ' last' : '')}>
        <Portrait universe={universe} character={character}/>
        <span className="cd-slot-label">{slot.name}</span>
        <span className="cd-slot-name">{character.name}</span>
        {values && !ranking && <b className="cd-slot-value">{slotValue(character, slot)}{tops?.has(i) && <span role="img" aria-label=", best rating"> ★</span>}</b>}
      </li>
      const inside = <>
        {ranking ? <b className="cd-slot-rank">{slot.name}</b> : <>
          <span className="cd-slot-icon" aria-hidden="true">{icons[slot.id]}</span>
          <b>{slot.name}</b>
          {mode === 'team' && <small>{slotHint(slot)}</small>}
        </>}
      </>
      return <li key={slot.id} className="cd-slot empty">
        {place ? <Button onClick={() => place(i)} disabled={!choosing}
          aria-label={choosing ? `Put ${choosing.name} in ${slot.name}` : slot.name + ', pick a character first'}>{inside}</Button> : inside}
      </li>
    })}
  </ol>
}
