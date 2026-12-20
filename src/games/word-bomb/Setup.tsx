import { playSound } from '../../shared/audio/sounds'
import { usePrefs } from '../../shared/prefs'
import { AdultToggle } from '../../shared/ui/AdultToggle'
import { Ghost, Spark } from '../../shared/ui/Background'
import { Button, Icon } from '../../shared/ui/UI'
import { Bomb } from './Art'
import { activePacks, playerLimits, settingsError, strikeOptions, targets, visiblePacks, type Goal, type Settings } from './logic'

export function setupError(settings: Settings, adult: boolean) {
  return settingsError(settings) || (activePacks(settings, adult).length ? '' : 'Choose at least one prompt pack.')
}

export function Setup({ settings: s, update, start }: {
  settings: Settings; update: (s: Settings) => void; start: () => void
}) {
  const { muted, adultContent } = usePrefs()
  const [min, max] = playerLimits
  const size = s.players.length
  const bomb = s.mode === 'bomb'
  const error = setupError(s, adultContent)
  const packs = visiblePacks(s.mode, adultContent)
  const selected = s.packs[s.mode]
  const count = packs.reduce((sum, p) => sum + (selected.includes(p.id) ? p.prompts.length : 0), 0)
  function change(patch: Partial<Settings>, quiet = false) {
    if (!quiet) playSound('tap', muted)
    update({ ...s, ...patch })
  }
  function add() {
    let number = size + 1
    while (s.players.some(n => n.trim().toLowerCase() === 'player ' + number)) number++
    change({ players: [...s.players, 'Player ' + number] })
  }
  function setGoal(goal: Goal) {
    change({ goal, target: targets[goal].includes(s.target) ? s.target : targets[goal][1]! })
  }
  return <>
    <div className="hero wb-hero">
      <div><h1>Word Bomb <Spark/></h1><p>{bomb ? 'Say an answer, pass the phone. Don’t be holding it when it blows.' : 'Name three in five seconds.'}</p></div>
      <Bomb className="wb-hero-bomb"/>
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
        <p className="note">Sit in this order around the circle.</p>
      </section>
      <div className="options">
        <section className="panel rules wb-options">
          <h2><Icon name="sliders" size={24}/>Game settings</h2>
          <div className="setting">
            <div className="label" id="wb-mode"><Icon name="play"/>Mode</div>
            <div className="segments" role="group" aria-labelledby="wb-mode">
              <Button aria-pressed={bomb} onClick={() => change({ mode: 'bomb' })}>Bomb</Button>
              <Button aria-pressed={!bomb} onClick={() => change({ mode: 'quick' })}>Quick Three</Button>
            </div>
          </div>
          <p className="note">{bomb
            ? 'Pass the phone around the circle. Whoever holds it when the hidden fuse runs out gets a strike. Too many strikes and you’re out.'
            : 'Each player gets a prompt and five seconds to name three answers. The group judges.'}</p>
          {bomb ? <div className="setting">
            <div className="label" id="wb-strikes"><Icon name="close"/>Strikes</div>
            <div className="segments" role="group" aria-labelledby="wb-strikes">
              {strikeOptions.map(n => <Button key={n} aria-pressed={s.strikes === n} onClick={() => change({ strikes: n })}>{n}</Button>)}
            </div>
          </div> : <>
            <div className="setting">
              <div className="label" id="wb-goal"><Icon name="check"/>Play until</div>
              <div className="segments" role="group" aria-labelledby="wb-goal">
                <Button aria-pressed={s.goal === 'points'} onClick={() => setGoal('points')}>Points</Button>
                <Button aria-pressed={s.goal === 'rounds'} onClick={() => setGoal('rounds')}>Rounds</Button>
              </div>
            </div>
            <div className="setting">
              <div className="label" id="wb-target"><Icon name="loop"/>{s.goal === 'points' ? 'First to' : 'Rounds'}</div>
              <div className="segments" role="group" aria-labelledby="wb-target">
                {targets[s.goal].map(n => <Button key={n} aria-pressed={s.target === n} onClick={() => change({ target: n })}>{n}</Button>)}
              </div>
            </div>
          </>}
          <AdultToggle label="18+ packs"/>
        </section>
        <section className="panel wb-packs">
          <div className="row"><h2><Icon name="grids" size={24}/>Prompt packs</h2><p className="note">{count} prompts</p></div>
          <div className="chips">
            {packs.map(pack => {
              const active = selected.includes(pack.id)
              return <Button key={pack.id} className="chip" aria-pressed={active} onClick={() => change({
                packs: { ...s.packs, [s.mode]: active ? selected.filter(id => id !== pack.id) : [...selected, pack.id] },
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
