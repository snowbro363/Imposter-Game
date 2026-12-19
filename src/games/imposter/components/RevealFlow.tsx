import { categories } from '../../../content/words'
import { PassScreen } from '../../../shared/ui/PassScreen'
import { hintFor } from '../logic/reducer'
import type { Game } from '../logic/types'

export function RevealFlow({ game, next }: { game: Game; next: () => void }) {
  const { turn, settings, deal } = game
  const spy = deal.spies.includes(turn)
  const category = categories.find(c => c.id === deal.category)!
  return <>
    {turn === 0 && deal.reshuffled && <p className="note" role="status">All words played – starting over</p>}
    <PassScreen key={turn} eyebrow={'Player ' + (turn + 1) + ' of ' + settings.names.length}
      player={settings.names[turn]!} ghost={turn} done={next} secret={() => {
        // Computed only while the card is open, so a hidden card holds no secret text.
        const hint = spy ? hintFor(deal.secret, settings) : null
        return <>
          <span className="category">{category.emoji} {category.name}</span>
          {spy ? <><b className="danger">You are the IMPOSTER</b><span>{hint ? 'Hint · ' + hint : 'No hint this round'}</span></> :
            <><span>Your secret word</span><b>{deal.secret.word}</b></>}
        </>
      }}/>
  </>
}
