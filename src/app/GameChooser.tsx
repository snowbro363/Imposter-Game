import { Spark } from '../shared/ui/Background'
import { Button, Icon } from '../shared/ui/UI'
import type { GameDefinition } from './types'

export function GameChooser({ games, choose, preload }: {
  games: GameDefinition[]; choose: (id: string) => void; preload?: (game: GameDefinition) => Promise<unknown>
}) {
  return <div className="chooser">
    <div className="chooser-title">
      <h1>Choose a game <Spark/></h1>
      <p>One phone. A room full of friends.</p>
    </div>
    <div className="game-cards">
      {games.map(game => {
        const { id, name, tagline, players: [min, max], card, Art } = game
        // Start downloading a game's code as soon as someone reaches for it.
        const warm = () => void preload?.(game).catch(() => {})
        return <article key={id} className={'game-card ' + card} onPointerEnter={warm} onPointerDown={warm} onFocus={warm}>
          <div className="game-art"><Art/></div>
          <div className="game-copy">
            <span className="capacity"><Icon name="users" size={17}/>{min}–{max} players</span>
            <h2>{name}</h2>
            <p>{tagline}</p>
            <Button className="primary" onClick={() => choose(id)} aria-label={'Play ' + name}>Play {name} <Icon name="arrow"/></Button>
          </div>
        </article>
      })}
    </div>
  </div>
}
