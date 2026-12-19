import { Spark } from '../shared/ui/Background'
import { Button, Icon } from '../shared/ui/UI'
import type { GameDefinition } from './types'

export function GameChooser({ games, choose }: { games: GameDefinition[]; choose: (id: string) => void }) {
  return <div className="chooser">
    <div className="chooser-title">
      <h1>Choose a game <Spark/></h1>
      <p>One phone. A room full of friends.</p>
    </div>
    <div className="game-cards">
      {games.map(({ id, name, tagline, players: [min, max], card, Art }) =>
        <article key={id} className={'game-card ' + card}>
          <div className="game-art"><Art/></div>
          <div className="game-copy">
            <span className="capacity"><Icon name="users" size={17}/>{min}–{max} players</span>
            <h2>{name}</h2>
            <p>{tagline}</p>
            <Button className="primary" onClick={() => choose(id)} aria-label={'Play ' + name}>Play {name} <Icon name="arrow"/></Button>
          </div>
        </article>)}
    </div>
  </div>
}
