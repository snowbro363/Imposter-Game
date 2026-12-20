import { playSound } from '../../shared/audio/sounds'
import { usePrefs } from '../../shared/prefs'
import { AdultToggle } from '../../shared/ui/AdultToggle'
import { Ghost, Spark } from '../../shared/ui/Background'
import { Button, Icon } from '../../shared/ui/UI'
import { HeroDial } from './Art'
import { activePacks, coopCards, coopLimits, settingsError, targets, teamLimits, visiblePacks,
  type Goal, type Settings, type Team } from './logic'

export const teamGhosts = [3, 7]

export function setupError(settings: Settings, adult: boolean) {
  return settingsError(settings) || (activePacks(settings, adult).length ? '' : 'Choose at least one pack.')
}

/** The next free "Player N" name across every roster. */
function nextName(s: Settings) {
  const taken = new Set([...s.players, ...s.teams.flatMap(t => t.players)].map(n => n.trim().toLowerCase()))
  let number = 1
  while (taken.has('player ' + number)) number++
  return 'Player ' + number
}

function TeamEditor({ index, team, fresh, change }: {
  index: number; team: Team; fresh: string; change: (team: Team) => void
}) {
  const { name, players } = team
  const label = 'Team ' + (index + 1)
  return <section className="panel sk-team" aria-label={label}>
    <div className="player sk-team-name">
      <Ghost id={teamGhosts[index]!}/>
      <input aria-label={label + ' name'} value={name} maxLength={24} placeholder={label} autoComplete="off"
        onFocus={e => e.currentTarget.select()} onChange={e => change({ ...team, name: e.target.value })}/>
      <Icon name="edit" size={17}/>
    </div>
    {players.map((player, i) => <div className="player" key={i}>
      <span>{i + 1}</span>
      <input value={player} aria-label={label + ' player ' + (i + 1)} placeholder={'Player ' + (i + 1)} autoComplete="off"
        maxLength={24} onFocus={e => e.currentTarget.select()}
        onChange={e => change({ ...team, players: players.map((p, j) => i === j ? e.target.value : p) })}/>
      <Button className="icon" disabled={players.length <= teamLimits[0]} aria-label={'Remove ' + (player || 'player ' + (i + 1)) + ' from ' + name}
        onClick={() => change({ ...team, players: players.filter((_, j) => i !== j) })}><Icon name="close" size={17}/></Button>
    </div>)}
    <Button className="add" disabled={players.length >= teamLimits[1]} onClick={() => change({ ...team, players: [...players, fresh] })}>
      <Icon name="plus"/>Add player
    </Button>
  </section>
}

export function Setup({ settings: s, update, start }: {
  settings: Settings; update: (s: Settings) => void; start: () => void
}) {
  const { muted, adultContent } = usePrefs()
  const teams = s.mode === 'teams'
  const error = setupError(s, adultContent)
  const packs = visiblePacks(adultContent)
  const count = packs.reduce((sum, p) => sum + (s.packs.includes(p.id) ? p.spectra.length : 0), 0)
  const fresh = nextName(s)
  function change(patch: Partial<Settings>, quiet = false) {
    if (!quiet) playSound('tap', muted)
    update({ ...s, ...patch })
  }
  function setGoal(goal: Goal) {
    change({ goal, target: targets[goal].includes(s.target) ? s.target : targets[goal][1]! })
  }
  return <>
    <div className="hero sk-hero">
      <div><h1>On the Scale <Spark/></h1><p>One clue. One needle. Find the hidden spot on the scale.</p></div>
      <HeroDial/>
    </div>
    <section className="panel sk-mode">
      <div className="setting">
        <div className="label" id="sk-mode"><Icon name="play"/>Mode</div>
        <div className="segments" role="group" aria-labelledby="sk-mode">
          <Button aria-pressed={teams} onClick={() => change({ mode: 'teams' })}>Two teams</Button>
          <Button aria-pressed={!teams} onClick={() => change({ mode: 'coop' })}>Co-op</Button>
        </div>
      </div>
      <p className="note">{teams
        ? 'Teams take turns. A new clue-giver each turn, in the order below.'
        : 'Everyone plays together against the scale: ' + coopCards + ' cards, one shared score.'}</p>
    </section>
    {teams ? <div className="team-grid sk-teams">
      {s.teams.map((team, i) => <TeamEditor key={i} index={i} team={team} fresh={fresh} change={value => {
        const next: [Team, Team] = [...s.teams]
        next[i] = value
        change({ teams: next }, true)
      }}/>)}
    </div> : <section className="panel players sk-roster">
      <div className="row">
        <h2><Icon name="users" size={24}/>Players</h2>
        <span className="counter">{s.players.length} / {coopLimits[1]}</span>
      </div>
      <div className="roster">
        {s.players.map((name, i) => <div className="player" key={i}>
          <Ghost id={i % 12}/>
          <input aria-label={'Player ' + (i + 1) + ' name'} autoComplete="off" maxLength={24}
            placeholder={'Player ' + (i + 1)} onFocus={e => e.currentTarget.select()} value={name}
            onChange={e => change({ players: s.players.map((n, j) => i === j ? e.target.value : n) }, true)}/>
          <Button className="icon" disabled={s.players.length <= coopLimits[0]} aria-label={'Remove ' + (name || 'player ' + (i + 1))}
            onClick={() => change({ players: s.players.filter((_, j) => j !== i) })}><Icon name="close" size={18}/></Button>
        </div>)}
      </div>
      <Button className="add" onClick={() => change({ players: [...s.players, fresh] })} disabled={s.players.length >= coopLimits[1]}>
        {s.players.length < coopLimits[1] ? <><Icon name="plus"/> Add player</> : coopLimits[1] + ' player limit'}
      </Button>
      <p className="note">Clue-givers take turns in this order.</p>
    </section>}
    <div className="sk-split">
      <section className="panel rules sk-options">
        <h2><Icon name="sliders" size={24}/>Game settings</h2>
        {teams && <>
          <div className="setting">
            <div className="label" id="sk-goal"><Icon name="check"/>Play until</div>
            <div className="segments" role="group" aria-labelledby="sk-goal">
              <Button aria-pressed={s.goal === 'points'} onClick={() => setGoal('points')}>Points</Button>
              <Button aria-pressed={s.goal === 'rounds'} onClick={() => setGoal('rounds')}>Rounds</Button>
            </div>
          </div>
          <div className="setting">
            <div className="label" id="sk-target"><Icon name="loop"/>{s.goal === 'points' ? 'First to' : 'Rounds'}</div>
            <div className="segments" role="group" aria-labelledby="sk-target">
              {targets[s.goal].map(n => <Button key={n} aria-pressed={s.target === n} onClick={() => change({ target: n })}>{n}</Button>)}
            </div>
          </div>
          <div className="setting">
            <div className="label" id="sk-bonus"><Icon name="arrow"/>Left/right call</div>
            <div className="segments" role="group" aria-labelledby="sk-bonus">
              <Button aria-pressed={!s.bonus} onClick={() => change({ bonus: false })}>Off</Button>
              <Button aria-pressed={s.bonus} onClick={() => change({ bonus: true })}>On</Button>
            </div>
          </div>
          <p className="note">{s.bonus
            ? 'After each guess, the other team calls whether the target is left or right of the needle for 1 bonus point.'
            : 'Only the guessing team scores.'}</p>
        </>}
        {!teams && <p className="note">Score up to 4 points per card, {coopCards * 4} in all. See how in sync your barkada is.</p>}
        <AdultToggle label="18+ pack"/>
      </section>
      <section className="panel sk-packs">
        <div className="row"><h2><Icon name="grids" size={24}/>Scales</h2><p className="note">{count} cards</p></div>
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
    <div className="launch">
      {error && <p className="error" role="alert">{error}</p>}
      <Button className="primary" disabled={!!error} onClick={start}><Icon name="play" size={22}/>Start Game</Button>
    </div>
  </>
}
