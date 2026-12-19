import { categories } from '../../../content/words'
import { PassScreen } from '../../../shared/ui/PassScreen'
import type { Game } from '../logic/types'

export function RevealFlow({ game, next }: { game: Game; next: () => void }) {
  const { turn, settings, deal } = game
  const spy = deal.spies.includes(turn)
  const category = categories.find(c => c.id === deal.category)!
  return <PassScreen key={turn} eyebrow={'Player ' + (turn + 1) + ' of ' + settings.names.length}
    player={settings.names[turn]!} ghost={turn} done={next} secret={() => <>
      <span className="category">{category.emoji} {category.name}</span>
      {spy ? <><b className="danger">You are the IMPOSTER</b><span>Hint · {deal.secret.hint}</span></> :
        <><span>Your secret word</span><b>{deal.secret.word}</b></>}
    </>}/>
}
