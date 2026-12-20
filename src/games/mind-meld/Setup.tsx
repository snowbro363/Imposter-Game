import { playSound } from '../../shared/audio/sounds'
import { usePrefs } from '../../shared/prefs'
import { AdultToggle } from '../../shared/ui/AdultToggle'
import { Ghost, Spark } from '../../shared/ui/Background'
import { Button, Icon } from '../../shared/ui/UI'
import { MeldMark } from './Art'
import { activePacks, playerLimits, roundOptions, roundRobin, settingsError, visiblePacks, type Settings } from './logic'

export function setupError(settings: Settings, adult: boolean) {
  return settingsError(settings) ||
    (settings.starter && !activePacks(settings, adult).length ? 'Choose at least one starter pack.' : '')
}

/** How many pair-ups the chosen rotation makes, for the setup note. */
export function turnCount(settings: Settings): number {
  const rounds = roundRobin(settings.players.length)
  if (!rounds.length) return 0
  if (settings.pairing === 'everyone') return rounds.reduce((sum, r) => sum + r.length, 0)
  let total = 0
  for (let r = 0; r < settings.rounds; r++) total += rounds[r % rounds.length]!.length
  return total
}

export function Setup({ settings: s, update, start }: {
  settings: Settings; update: (s: Settings) => void; start: () => void
}) {
  const { muted, adultContent } = usePrefs()
  const [min, max] = playerLimits
  const size = s.players.length
  const error = setupError(s, adultContent)
  const packs = visiblePacks(adultContent)
  const count = packs.reduce((sum, p) => sum + (s.packs.includes(p.id) ? p.prompts.length : 0), 0)
  const turns = turnCount(s)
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
    <div className="hero mm-hero">
      <div><h1>Mind Meld <Spark/></h1><p>Count down, say a word at the same time, and keep linking until your brains match.</p></div>
      <MeldMark className="mm-hero-mark"/>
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
        <p className="note">Players team up two at a time. Pairs rotate so everyone gets a partner.</p>
      </section>
      <div className="options">
        <section className="panel rules mm-options">
          <h2><Icon name="sliders" size={24}/>Game settings</h2>
          <div className="setting">
            <div className="label" id="mm-pairing"><Icon name="loop"/>Pairs</div>
            <div className="segments" role="group" aria-labelledby="mm-pairing">
              <Button aria-pressed={s.pairing === 'everyone'} onClick={() => change({ pairing: 'everyone' })}>Everyone</Button>
              <Button aria-pressed={s.pairing === 'rounds'} onClick={() => change({ pairing: 'rounds' })}>Rounds</Button>
            </div>
          </div>
          {s.pairing === 'rounds' && <div className="setting">
            <div className="label" id="mm-rounds"><Icon name="clock"/>Rounds</div>
            <div className="segments" role="group" aria-labelledby="mm-rounds">
              {roundOptions.map(n => <Button key={n} aria-pressed={s.rounds === n} onClick={() => change({ rounds: n })}>{n}</Button>)}
            </div>
          </div>}
          <p className="note">{s.pairing === 'everyone'
            ? 'Every player partners every other player once.'
            : 'Everyone partners up once per round.'}
            {size % 2 === 1 && size > 2 ? ' With an odd number, one player sits out each round.' : ''}
            {turns > 0 && <> <b>{turns} {turns === 1 ? 'pair-up' : 'pair-ups'}</b>{turns > 24 ? ', a long game.' : '.'}</>}</p>
          <div className="setting">
            <div className="label" id="mm-starter"><Icon name="play"/>Starter word</div>
            <div className="segments" role="group" aria-labelledby="mm-starter">
              <Button aria-pressed={s.starter} onClick={() => change({ starter: true })}>On</Button>
              <Button aria-pressed={!s.starter} onClick={() => change({ starter: false })}>Off</Button>
            </div>
          </div>
          <p className="note">{s.starter
            ? 'Each pair’s first try starts from a word on screen.'
            : 'Each pair’s first try starts with any word at all.'}</p>
          <AdultToggle label="18+ pack"/>
        </section>
        {s.starter && <section className="panel mm-packs">
          <div className="row"><h2><Icon name="grids" size={24}/>Starter packs</h2><p className="note">{count} words</p></div>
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
        </section>}
      </div>
    </div>
    <div className="launch">
      {error && <p className="error" role="alert">{error}</p>}
      <Button className="primary" disabled={!!error} onClick={start}><Icon name="play" size={22}/>Start Game</Button>
    </div>
  </>
}
