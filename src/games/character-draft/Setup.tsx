import { universes } from '../../content/universes'
import { playSound } from '../../shared/audio/sounds'
import { usePrefs } from '../../shared/prefs'
import { Ghost, Spark } from '../../shared/ui/Background'
import { Button, Icon } from '../../shared/ui/UI'
import { CharacterDraftArt } from './Art'
import { debateOptions, duelOptions, modeOf, modes, playerLimits, rankingOptions, rerollOptions, settingsError,
  type Settings } from './logic'

type IconName = Parameters<typeof Icon>[0]['name']

function Choice<T extends string | number>({ id, label, icon, options, value, set }: {
  id: string; label: string; icon: IconName; options: readonly (readonly [T, string])[]; value: T; set: (value: T) => void
}) {
  return <div className="setting">
    <div className="label" id={id}><Icon name={icon}/>{label}</div>
    <div className="segments" role="group" aria-labelledby={id}>
      {options.map(([option, name]) => <Button key={option} aria-pressed={value === option} onClick={() => set(option)}>{name}</Button>)}
    </div>
  </div>
}

export function Setup({ settings: s, update, start }: {
  settings: Settings; update: (s: Settings) => void; start: () => void
}) {
  const { muted } = usePrefs()
  const [, max] = playerLimits
  const size = s.players.length
  const mode = modeOf(s.mode)
  const error = settingsError(s)
  const lineups = s.mode === 'build' || s.mode === 'team'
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
    <div className="hero cd-hero">
      <div><h1>Character Draft <Spark/></h1><p>Stop the roll. Draft your lineup. Defend it.</p></div>
      <CharacterDraftArt/>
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
            <Button className="icon" disabled={size <= 1} aria-label={'Remove ' + (name || 'player ' + (i + 1))}
              onClick={() => change({ players: s.players.filter((_, j) => j !== i) })}><Icon name="close" size={18}/></Button>
          </div>)}
        </div>
        <Button className="add" onClick={add} disabled={size >= max}>
          {size < max ? <><Icon name="plus"/> Add player</> : max + ' player limit'}
        </Button>
      </section>
      <div className="options">
        <section className="panel">
          <h2><Icon name="grids" size={24}/>Mode</h2>
          <div className="chips cd-modes" role="group" aria-label="Mode">
            {modes.map(m => <Button key={m.id} className="chip" aria-pressed={s.mode === m.id} onClick={() => change({ mode: m.id })}>
              <span aria-hidden="true">{m.emoji}</span>{m.name}
            </Button>)}
          </div>
          <p className="note cd-mode-note">{mode.note}{mode.min > 1 && ` ${mode.min}+ players.`}</p>
        </section>
        <section className="panel rules">
          <h2><Icon name="sliders" size={24}/>Game settings</h2>
          <Choice id="cd-universe" label="Universe" icon="spy" value={s.universe} set={universe => change({ universe })}
            options={universes.map(u => [u.id, u.name] as const)}/>
          {lineups && <>
            <Choice id="cd-pick" label="Each roll" icon="shuffle" value={s.pick} set={pick => change({ pick })}
              options={[['one', 'Keep it'], ['three', 'Pick 1 of 3']]}/>
            <Choice id="cd-rerolls" label="Re-rolls each" icon="loop" value={s.rerolls} set={rerolls => change({ rerolls })}
              options={rerollOptions.map(n => [n, String(n)] as const)}/>
          </>}
          {s.mode === 'ranking' && <Choice id="cd-rankings" label="Rounds" icon="loop" value={s.rankings}
            set={rankings => change({ rankings })} options={rankingOptions.map(n => [n, String(n)] as const)}/>}
          {s.mode === 'versus' ? <>
            <Choice id="cd-duels" label="Match-ups" icon="loop" value={s.duels} set={duels => change({ duels })}
              options={duelOptions.map(n => [n, String(n)] as const)}/>
            <Choice id="cd-debate" label="Debate timer" icon="clock" value={s.debate} set={debate => change({ debate })}
              options={debateOptions.map(n => [n, n ? n + 's' : 'Off'] as const)}/>
          </> : <Choice id="cd-luck" label="Luck" icon="sliders" value={s.luck} set={luck => change({ luck })}
            options={[['balanced', 'Balanced'], ['random', 'Random']]}/>}
          {lineups && size > 1 && <Choice id="cd-judge" label="Who decides" icon="check" value={s.judge} set={judge => change({ judge })}
            options={[['score', 'Ratings'], ['friends', 'Friends']]}/>}
          {s.mode !== 'versus' && <p className="note">{s.luck === 'balanced'
            ? 'Balanced: everyone gets the same mix of strong and weak characters.'
            : 'Random: anyone can come up, fair or not.'}</p>}
        </section>
      </div>
    </div>
    <div className="launch">
      {error && <p className="error" role="alert">{error}</p>}
      <Button className="primary" disabled={!!error} onClick={start}><Icon name="play" size={22}/>Start Game</Button>
    </div>
  </>
}
