import type { Game } from '../logic/types'
import { Ghost } from '../../../shared/ui/Background'
import { Button, Icon } from '../../../shared/ui/UI'

export function DescribePhase({ game, next }: { game: Game; next: () => void }) {
  const { settings: { names, loops }, deal: { order }, turn } = game
  const index = turn % names.length
  const id = order[index]!
  return <>
    <p className="eyebrow">Clues · Loop {Math.floor(turn/names.length)+1} of {loops}</p>
    <Ghost id={id}/>
    <h1>{names[id]}’s turn</h1>
    <p>Say one clue out loud. Keep the word a secret!</p>
    <ol className="order">
      {order.map((player, i) => <li key={player} aria-current={index === i ? 'step' : undefined}>
        {i < index ? <Icon name="check" size={16}/> : i+1} {names[player]}
      </li>)}
    </ol>
    <Button className="primary" onClick={next}>Next <Icon name="arrow"/></Button>
  </>
}
