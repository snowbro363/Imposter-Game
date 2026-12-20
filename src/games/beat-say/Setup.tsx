import { beatGrids, beatSets } from '../../content/prompts/beat-say'
import { playSound } from '../../shared/audio/sounds'
import { usePrefs } from '../../shared/prefs'
import { Ghost, Spark } from '../../shared/ui/Background'
import { Button, Icon } from '../../shared/ui/UI'
import { BeatBoard } from './Art'
import { bpmFor, maxLevel, playerLimits, settingsError, type Settings } from './logic'

export function Setup({ settings: s, update, start }: {
  settings: Settings; update: (s: Settings) => void; start: () => void
}) {
  const { muted } = usePrefs()
  const [min, max] = playerLimits
  const shown = s.solo ? s.players.slice(0, 1) : s.players
  const size = s.players.length
  const error = settingsError(s)
  const count = beatGrids.filter(g => s.sets.includes(g.set)).length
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
    <div className="hero sb-hero">
      <div><h1>Sakto Beat <Spark/></h1><p>Say each picture right on the beat. One slip and you’re out.</p></div>
      <BeatBoard className="sb-hero-board"/>
    </div>
    <div className="board">
      <section className="panel players">
        <div className="row">
          <h2><Icon name="users" size={24}/>{s.solo ? 'Player' : 'Players'}</h2>
          <span className="counter">{s.solo ? 'Solo' : size + ' / ' + max}</span>
        </div>
        <div className="roster">
          {shown.map((name, i) => <div className="player" key={i}>
            <Ghost id={i % 12}/>
            <input aria-label={'Player ' + (i + 1) + ' name'} autoComplete="off" maxLength={24}
              placeholder={'Player ' + (i + 1)} onFocus={e => e.currentTarget.select()} value={name}
              onChange={e => change({ players: s.players.map((n, j) => i === j ? e.target.value : n) }, true)}/>
            {!s.solo && <Button className="icon" disabled={size <= min} aria-label={'Remove ' + (name || 'player ' + (i + 1))}
              onClick={() => change({ players: s.players.filter((_, j) => j !== i) })}><Icon name="close" size={18}/></Button>}
          </div>)}
        </div>
        {!s.solo && <Button className="add" onClick={add} disabled={size >= max}>
          {size < max ? <><Icon name="plus"/> Add player</> : max + ' player limit'}
        </Button>}
        <p className="note">{s.solo ? 'Practice on your own. Your barkada list is kept for later.' : 'Turns go in this order.'}</p>
      </section>
      <div className="options">
        <section className="panel rules sb-options">
          <h2><Icon name="sliders" size={24}/>Game settings</h2>
          <div className="setting">
            <div className="label" id="sb-mode"><Icon name="users"/>Play</div>
            <div className="segments" role="group" aria-labelledby="sb-mode">
              <Button aria-pressed={!s.solo} onClick={() => change({ solo: false })}>Barkada</Button>
              <Button aria-pressed={s.solo} onClick={() => change({ solo: true })}>Solo practice</Button>
            </div>
          </div>
          <div className="setting">
            <div className="label" id="sb-labels"><Icon name="edit"/>Tagalog labels</div>
            <div className="segments" role="group" aria-labelledby="sb-labels">
              <Button aria-pressed={!s.labels} onClick={() => change({ labels: false })}>Off</Button>
              <Button aria-pressed={s.labels} onClick={() => change({ labels: true })}>On</Button>
            </div>
          </div>
          <p className="note">Labels show the Tagalog word under each Pinoy picture.</p>
          <div className="setting">
            <div className="label"><Icon name="music"/>Tempo</div>
            <span className="sb-tempo">{maxLevel} levels · {bpmFor(1)} → {bpmFor(maxLevel)} BPM</span>
          </div>
        </section>
        <section className="panel sb-sets">
          <div className="row"><h2><Icon name="grids" size={24}/>Picture sets</h2><p className="note">{count} grids</p></div>
          <div className="chips">
            {beatSets.map(set => {
              const active = s.sets.includes(set.id)
              return <Button key={set.id} className="chip" aria-pressed={active} onClick={() => change({
                sets: active ? s.sets.filter(id => id !== set.id) : [...s.sets, set.id],
              })}>
                <span aria-hidden="true">{set.emoji}</span>{set.name}{active && <Icon name="check" size={16}/>}
              </Button>
            })}
          </div>
          <p className="note">{beatSets.map(set => set.name + ': ' + set.note).join('. ')}.</p>
        </section>
      </div>
    </div>
    <div className="launch">
      {error && <p className="error" role="alert">{error}</p>}
      <Button className="primary" disabled={!!error} onClick={start}><Icon name="play" size={22}/>Start Game</Button>
    </div>
  </>
}
