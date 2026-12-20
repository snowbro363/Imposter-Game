import { playSound } from '../../shared/audio/sounds'
import { usePrefs } from '../../shared/prefs'
import { AdultToggle } from '../../shared/ui/AdultToggle'
import { Ghost, Spark } from '../../shared/ui/Background'
import { Button, Icon } from '../../shared/ui/UI'
import { PointingHand } from './Art'
import { activePacks, playerLimits, roundOptions, settingsError, visiblePacks, type Settings } from './logic'

export function setupError(settings: Settings, adult: boolean) {
  return settingsError(settings) || (activePacks(settings, adult).length ? '' : 'Choose at least one prompt pack.')
}

export function Setup({ settings: s, update, start }: {
  settings: Settings; update: (s: Settings) => void; start: () => void
}) {
  const { muted, adultContent } = usePrefs()
  const [min, max] = playerLimits
  const size = s.players.length
  const point = s.mode === 'point'
  const error = setupError(s, adultContent)
  const packs = visiblePacks(adultContent)
  const count = packs.reduce((sum, p) => sum + (s.packs.includes(p.id) ? p.prompts.length : 0), 0)
  function change(patch: Partial<Settings>, quiet = false) {
    if (!quiet) playSound('tap', muted)
    update({ ...s, ...patch })
  }
  function add() {
    let number = size + 1
    while (s.players.some(n => n.trim().toLowerCase() === 'player ' + number)) number++
    change({ players: [...s.players, 'Player ' + number] })
  }
  return <>
    <div className="hero ml-hero">
      <div><h1>Turo-Turo <Spark/></h1><p>Most Likely To. Read the card, then point at the friend who fits it best.</p></div>
      <PointingHand className="ml-hero-hand"/>
    </div>
    <div className="board">
      <section className="panel players">
        <div className="row">
          <h2><Icon name="users" size={24}/>Players</h2>
          <span className="counter">{size} / {max}</span>
        </div>
        <div className="roster">
          {s.players.map((name, i) => <div className="player" key={i}>
            <Ghost id={i % 12}/>
            <input aria-label={'Player ' + (i + 1) + ' name'} autoComplete="off" maxLength={24}
              placeholder={'Player ' + (i + 1)} onFocus={e => e.currentTarget.select()} value={name}
              onChange={e => change({ players: s.players.map((n, j) => i === j ? e.target.value : n) }, true)}/>
            <Button className="icon" disabled={size <= min} aria-label={'Remove ' + (name || 'player ' + (i + 1))}
              onClick={() => change({ players: s.players.filter((_, j) => j !== i) })}><Icon name="close" size={18}/></Button>
          </div>)}
        </div>
        <Button className="add" onClick={add} disabled={size >= max}>
          {size < max ? <><Icon name="plus"/> Add player</> : max + ' player limit'}
        </Button>
      </section>
      <div className="options">
        <section className="panel rules ml-options">
          <h2><Icon name="sliders" size={24}/>Game settings</h2>
          <div className="setting">
            <div className="label" id="ml-mode"><Icon name="play"/>Mode</div>
            <div className="segments" role="group" aria-labelledby="ml-mode">
              <Button aria-pressed={point} onClick={() => change({ mode: 'point' })}>Point</Button>
              <Button aria-pressed={!point} onClick={() => change({ mode: 'vote' })}>Phone vote</Button>
            </div>
          </div>
          <p className="note">{point
            ? 'Count down together, then everyone points at once. Quick and loud.'
            : 'Pass the phone and vote in private. Results show as a chart once everyone has voted.'}</p>
          <div className="setting">
            <div className="label" id="ml-rounds"><Icon name="loop"/>Prompts</div>
            <div className="segments" role="group" aria-labelledby="ml-rounds">
              {roundOptions.map(n => <Button key={n} aria-pressed={s.rounds === n} onClick={() => change({ rounds: n })}>
                {n || 'Endless'}
              </Button>)}
            </div>
          </div>
          {!point && <div className="setting">
            <div className="label" id="ml-self"><Icon name="check"/>Self-votes</div>
            <div className="segments" role="group" aria-labelledby="ml-self">
              <Button aria-pressed={!s.selfVote} onClick={() => change({ selfVote: false })}>Off</Button>
              <Button aria-pressed={s.selfVote} onClick={() => change({ selfVote: true })}>On</Button>
            </div>
          </div>}
          <AdultToggle label="18+ pack"/>
        </section>
        <section className="panel ml-packs">
          <div className="row"><h2><Icon name="grids" size={24}/>Prompt packs</h2><p className="note">{count} prompts</p></div>
          <div className="chips">
            {packs.map(pack => {
              const active = s.packs.includes(pack.id)
              return <Button key={pack.id} className="chip" aria-pressed={active} onClick={() => change({
                packs: active ? s.packs.filter(id => id !== pack.id) : [...s.packs, pack.id],
              })}>
                <span aria-hidden="true">{pack.emoji}</span>{pack.name}{active && <Icon name="check" size={16}/>}
              </Button>
            })}
          </div>
        </section>
      </div>
    </div>
    <div className="launch">
      {error && <p className="error" role="alert">{error}</p>}
      <Button className="primary" disabled={!!error} onClick={start}><Icon name="play" size={22}/>Start Game</Button>
    </div>
  </>
}
