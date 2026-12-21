import { useEffect, useState, type Dispatch } from 'react'
import { activeMayor, advanced, awake, classic, dealRoles, living, majority, maxSeats, maxWolves, minSeats,
  nightOrder, nightRoles, reading, remaining, specialties, targets, team, villageError, votingPower, winner, wolfCount,
  canPass, doublePick, extraAvailable, extraMoves, voters, setPlayingHost, type Specialty,
  type Role, type Village, type WolfAction, type WolfGame } from './logic'
import { useWakeLock } from '../../shared/hooks/useWakeLock'
import { playSound } from '../../shared/audio/sounds'
import { Ghost, Spark } from '../../shared/ui/Background'
import { cards, roster } from './wolfRoles'
import { roleGuide } from './wolfGuide'
import { weight } from './wolfPowers'
import { options, participants, privateUpdates, validPlan, type Plan } from './wolfAuto'
import { Button, Icon, Modal } from '../../shared/ui/UI'

interface Props {
  game: WolfGame
  send: Dispatch<WolfAction>
  muted: boolean
  exiting: boolean
}

type SettingsProps = { village: Village; update: (v: Village) => void }

function matches(village: Village, preset: Specialty[]) {
  return village.wolves === null && village.enabled.length === preset.length && preset.every(r => village.enabled.includes(r))
}

function RolePicker({ village, update }: SettingsProps) {
  const { wolves, names, enabled } = village
  const [browse, setBrowse] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const free = remaining(village)
  const solo = enabled.filter(r => team(r) === 'Solo').length
  const sides = ['Pack', 'Village', 'Solo']
  const visible = roster.filter(r => (filter === 'All' || team(r) === filter)
    && [r, cards[r][3]].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
  const error = villageError(village)
  const count = wolfCount(village)
  const presets = { Classic: classic, Advanced: advanced(names.length) }
  function toggle(role: Specialty) {
    update({ ...village, enabled: enabled.includes(role) ? enabled.filter(r => r !== role) : [...enabled, role] })
  }
  return <section className="panel wolf-picker">
    <div className="row"><h2><Icon name="sliders"/>Roles</h2>
      <div role="group" aria-label="Role presets" className="segments">
        {Object.entries(presets).map(([name, set]) => <Button key={name}
          aria-pressed={matches(village, set)}
          onClick={() => update({ ...village, wolves: null, enabled: set })}>{name}</Button>)}
      </div>
    </div>
    <div className="setting">
      <label className="label" htmlFor="pack-size">Werewolves</label>
      <div className="select">
        <select id="pack-size" value={wolves ?? 'auto'}
          onChange={e => update({ ...village, wolves: e.target.value === 'auto' ? null : Number(e.target.value) })}>
          <option value="auto">Auto · {wolfCount({ ...village, wolves: null })}</option>
          {Array.from({length: maxWolves(names.length)}, (_, i) => <option key={i} value={i+1}>{i+1}</option>)}
        </select><Icon name="down" size={16}/>
      </div>
    </div>
    <p className="note">Wolf roles use pack slots. The pack must be a minority.</p>
    <Button className="secondary wolf-browse" onClick={() => { setQuery(''); setFilter('All'); setBrowse(true) }}>
      <Icon name="grids"/>Browse all {roster.length} roles <Icon name="arrow"/>
    </Button>
    {sides.map(side => <div className="wolf-group" data-side={side} key={side}>
      <div className="row"><b>{side}</b><span>{side === 'Pack' ? count : side === 'Solo' ? solo : names.length - count - solo}</span></div>
      <div className="wolf-options">
        {specialties.filter(r => team(r) === side && enabled.includes(r)).map(role => <Button key={role} aria-label={role}
          aria-pressed={enabled.includes(role)} onClick={() => toggle(role)}>
          <span aria-hidden="true">{cards[role][1]}</span>{role}{role === 'Mason' && ' ×2'}<Icon name="close" size={15}/>
        </Button>)}
        <Button className="wolf-more" onClick={() => { setQuery(''); setFilter(side); setBrowse(true) }}><Icon name="plus" size={15}/>Add {side.toLowerCase()} role</Button>
      </div>
    </div>)}
    <p className="note" aria-live="polite">{free.wolves >= 0 && free.villagers >= 0
      ? 'Standard cards · Werewolf × ' + free.wolves + ' · Villager × ' + free.villagers
      : 'Too many special roles for this setup.'}</p>
    {browse && <Modal className="role-book" title="Choose roles" close={() => setBrowse(false)}>
      <input className="role-search" type="search" aria-label="Search roles" placeholder="Search roles or alternate names"
        value={query} onChange={e => { setQuery(e.target.value); setFilter('All') }}/>
      <div className="segments" role="group" aria-label="Filter roles">
        {['All', ...sides].map(side => <Button key={side} aria-pressed={filter === side} onClick={() => setFilter(side)}>{side}</Button>)}
      </div>
      <div className="role-list">
        {visible.length === 0 && <p>No roles found. Try a different name.</p>}
        {visible.map(r => {
          const [, emoji, description, alias] = cards[r]
          const fixed = r === 'Werewolf' || r === 'Villager'
          const selected = !fixed && enabled.includes(r)
          return <Button key={r} className="wolf-entry" data-side={team(r)} disabled={fixed}
            aria-label={r} aria-pressed={selected} onClick={() => !fixed && toggle(r)}>
            <span aria-hidden="true">{emoji}</span>
            <span><b>{r}{r === 'Mason' && ' ×2'}</b> <em>{team(r)}</em>
              {alias && <small>Also called {alias}</small>}<small>{description}</small></span>
            {fixed ? <small>Auto</small> : <Icon name={selected ? 'check' : 'plus'}/>}
          </Button>
        })}
      </div>
      <div className="book-footer">
        <p aria-live="polite" className={error ? 'danger' : ''}>{error || ('Werewolf × ' + free.wolves + ' · Villager × ' + free.villagers)}</p>
        <Button className="primary" onClick={() => setBrowse(false)}>Done</Button>
      </div>
    </Modal>}
  </section>
}

function Setup({ village, update, start }: SettingsProps & { start: () => void }) {
  const { moderator, names, playingHost } = village
  const error = villageError(village)
  const count = names.length
  function resize(names: string[]) {
    update({ ...village, names,
      enabled: matches(village, advanced(count)) ? advanced(names.length) : village.enabled,
      wolves: village.wolves === null ? null : Math.min(village.wolves, maxWolves(names.length)) })
  }
  function add() {
    const taken = [moderator, ...names].map(n => n.trim().toLowerCase())
    let i = 1
    while (taken.includes('player ' + i)) i++
    resize([...names, 'Player ' + i])
  }
  return <>
    <div className="hero"><div><h1>Werewolf <Spark/></h1>
      <p>Survive the night. Find the pack by day.</p></div></div>
    <div className="wolf-board">
      <section className="panel">
        <div className="row"><h2><Icon name="users"/>The village</h2><span className="counter">{count + (playingHost ? 0 : 1)} people</span></div>
        <div role="group" aria-label="Who runs the game?" className="segments wolf-mode">
          <Button aria-pressed={!playingHost} onClick={() => update(setPlayingHost(village, false))}>Moderator</Button>
          <Button aria-pressed={!!playingHost} onClick={() => update(setPlayingHost(village, true))}>Host plays</Button>
        </div>
        <label className="wolf-host">{playingHost ? 'Host name' : 'Moderator'}
          <span className="player"><Icon name="edit" size={17}/>
            <input maxLength={24} value={moderator} onFocus={e => e.target.select()}
              onChange={e => update({ ...village, moderator: e.target.value,
                names: playingHost ? [e.target.value, ...names.slice(1)] : names })}/>
          </span>
        </label>
        <p className="note">{playingHost ? 'The phone runs the game. You get a role, take private turns and vote with everyone else.' : 'The moderator runs the game and sits out of voting.'}</p>
        <div className="roster">
          {names.map((name, i) => playingHost && i === 0 ? null : <div className="player" key={i}>
            <Ghost id={i % 12}/>
            <input aria-label={'Player ' + (playingHost ? i : i+1) + ' name'} value={name} maxLength={24}
              placeholder={'Player ' + (playingHost ? i : i+1)} onFocus={e => e.target.select()}
              onChange={e => update({ ...village, names: names.map((n, j) => i === j ? e.target.value : n) })}/>
            <Button className="icon" aria-label={'Remove ' + name} disabled={count <= minSeats}
              onClick={() => resize(names.filter((_, j) => j !== i))}><Icon name="close" size={16}/></Button>
          </div>)}
        </div>
        <Button className="add" disabled={count >= maxSeats + (playingHost ? 1 : 0)} onClick={add}><Icon name="plus"/>Add player</Button>
      </section>
      <RolePicker village={village} update={update}/>
    </div>
    <div className="launch">
      {error && <p className="error" role="alert">{error}</p>}
      <Button className="primary" disabled={!!error} onClick={start}><Icon name="shuffle"/>Deal roles</Button>
    </div>
  </>
}

function usePrivateCard(exiting: boolean) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const hide = () => setOpen(false)
    if (exiting) hide()
    window.addEventListener('blur', hide)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('blur', hide)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [exiting])
  return [open && !exiting, setOpen] as const
}

function RoleCard({ game, send, muted, exiting }: Props) {
  const { seat, village, roles: deck } = game
  const role = deck[seat]!
  const [visible, setOpen] = usePrivateCard(exiting)
  const guide = roleGuide(role, village.enabled, village.playingHost)
  return <>
    <p className="eyebrow">Private card · {seat+1} of {deck.length}</p>
    {visible ? <h1 className="wolf-reader">{village.names[seat]}</h1> : <>
      <h1>Pass the phone to<br/><strong>{village.names[seat]}</strong></h1>
      <p>Keep your role secret. Hide the card before passing.</p>
    </>}
    <div className="perspective">
      <Button className="role" aria-expanded={visible} onClick={() => {
        playSound(visible ? 'hide' : 'flip', muted)
        setOpen(!visible)
      }}>
        {visible ? <span className="secret wolf-guide" data-side={team(role)}>
          <span className="wolf-identity">
            <span aria-hidden="true">{cards[role][1]}</span>
            <span><strong>{team(role) === 'Solo' ? 'Solo' : team(role) + ' team'}</strong><b>{role}</b></span>
          </span>
          {role === 'Mason' && <span className="wolf-contact">Fellow Mason · {village.names[deck.findIndex((r, i) => r === 'Mason' && i !== seat)]}</span>}
          {role === 'Headhunter' && game.bounty !== null && <span className="wolf-contact">Your target · {village.names[game.bounty]}</span>}
          <span><strong>At night</strong>{guide.night}</span>
          <span><strong>By day</strong>{guide.day}</span>
          <span className="wolf-goal"><strong>How you win</strong>{guide.goal}</span>
        </span> : <><Ghost id={seat % 12}/><span><Icon name="lock"/>Tap to reveal</span></>}
      </Button>
    </div>
    {visible && <Button className="primary" onClick={() => {
      setOpen(false)
      playSound('hide', muted)
      send({ type: 'next' })
    }}>Hide and pass <Icon name="arrow"/></Button>}
  </>
}

const cues: Record<keyof typeof nightRoles, [string, string]> = {
  swap: ['Choose two other players to exchange cards.', 'Swap cards'],
  steal: ['Choose a fallen player or pass.', 'Take role'],
  link: ['Point to two others to become a couple.', 'Link players'],
  block: ['Choose someone to silence tonight or pass.', 'Block powers'],
  scout: ['Point to someone to investigate.', 'Learn role'],
  sense: ['Point to a possible Seer.', 'Check for Seer'],
  hex: ['Point to someone to disguise as a wolf.', 'Confirm mark'],
  shadow: ['Signal to call a secret vote tomorrow or pass.', 'Call secret vote'],
  junior: ['Point to your revenge target.', 'Mark target'],
  hunt: ['Agree silently and point to one victim.', 'Confirm victim'],
  betray: ['Choose a packmate to strike or pass.', 'Strike packmate'],
  protect: ['Point to someone to protect.', 'Confirm protection'],
  guard: ['Point to someone else to defend.', 'Confirm guard'],
  amulet: ['Choose who carries the amulet tonight.', 'Give amulet'],
  trap: ['Point to the player you want to trap.', 'Set trap'],
  visit: ['Visit a player or stay home.', 'Visit'],
  silence: ['Point to someone to send away tomorrow.', 'Silence'],
  avenge: ['Choose who will fall with you.', 'Mark for revenge'],
  track: ['Point to a suspect for your last shot.', 'Track suspect'],
  recruit: ['Choose a player to invite into the sect.', 'Invite'],
  purge: ['Choose a suspected sect member.', 'Hunt sect'],
  raise: ['Point to a fallen player to revive or pass.', 'Revive'],
  brew: ['Signal a save, point to someone to poison, or pass.', 'Poison'],
  gun: ['Choose someone to shoot or pass.', 'Shoot'],
  test: ['Choose someone to test with holy water or pass.', 'Use holy water'],
  aim: ['Choose a new mark, fire at your previous mark, or pass.', 'Set mark'],
  vigil: ['Point to someone to reveal or shoot, or pass.', 'Shoot'],
  stab: ['Choose your victim.', 'Strike'],
  douse: ['Choose up to two players or signal to ignite your marks.', 'Douse'],
  peace: ['Choose a player to check and cancel voting, or pass.', 'Cancel vote and check'],
  aura: ['Choose one player to read.', 'Read aura'],
  inherit: ['Point to someone to check if you have inherited the sight.', 'Check player'],
  inspect: ['Point to someone to check.', 'Check player'],
  compare: ['Point to two others to compare.', 'Compare players'],
}

function Choices({ game, selected, pick }: { game: WolfGame; selected: number[]; pick: (i: number) => void }) {
  return <div className="choices">
    {targets(game).map(i => <Button key={i} className="secondary" aria-pressed={selected.includes(i)}
      onClick={() => pick(i)}><Ghost id={i % 12}/>{game.village.names[i]}</Button>)}
  </div>
}

function Night({ game, send, exiting }: Props) {
  const [hidden, setHidden] = useState(false)
  const [selected, pick] = useState<number[]>([])
  const { phase, round, village, roles: deck, checked } = game
  useEffect(() => {
    const hide = () => setHidden(true)
    if (exiting) hide()
    window.addEventListener('blur', hide)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('blur', hide)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [exiting])
  const next = () => send({ type: 'next' })
  if (hidden || exiting) return <>
    <p className="eyebrow">Night {round} · Private</p>
    <h1>Moderator only</h1><p>Return the phone to {village.moderator}.</p>
    <Button className="primary" onClick={() => setHidden(false)}>Resume night</Button>
  </>
  const label = <p className="eyebrow"><Icon name="lock" size={15}/> Moderator only · Night {round}</p>
  const order = nightOrder(game)
  const hide = <Button className="text" onClick={() => setHidden(true)}>Hide screen</Button>
  if (phase === 'report' || (phase === 'info' && game.info)) return <>
    {label}<h1>Private update</h1>
    {(game.info ? [game.info.message] : game.notes).map(message => <p className="wolf-cue" key={message}>{message}</p>)}
    <p>Signal privately. Ask anyone awake to close their eyes before continuing.</p>
    <Button className="primary" onClick={next}>Hide and continue</Button>{hide}
  </>
  if (phase === 'vision' && checked !== null) {
    const role = deck[checked]!
    return <>{label}<h1>{village.names[checked]}</h1>
      <div className="answer"><span className="wolf-symbol">{cards[role][1]}</span><b>{role}</b></div>
      <p>Show only the awake pack. Keep the wolves awake until they agree on a victim.</p>
      <Button className="primary" onClick={next}>Hide role and continue</Button>{hide}
    </>
  }
  if ((phase === 'signal' || phase === 'comparison') && checked !== null) {
    const pair = phase === 'comparison'
    const positive = pair ? reading(game, checked) === reading(game, game.second!) : reading(game, checked) === 'Pack'
    const observer = pair ? 'Detective' : 'Seer'
    const last = pair || !order.includes('compare')
    return <>{label}<h1>{village.names[checked]}{pair && ' & ' + village.names[game.second!]}</h1>
      <div className="answer"><span className="wolf-symbol">{positive ? '👍' : '👎'}</span>
        <b>{pair ? positive ? 'Same team' : 'Different teams' : positive ? 'Werewolf' : 'Non-wolf'}</b>
        Silently give the {observer} a thumbs {positive ? 'up' : 'down'}.</div>
      <p>“{observer}, close your eyes.”</p>
      <Button className="primary" onClick={next}>{last ? 'Hide and end night' : 'Hide and continue'}</Button>{hide}
    </>
  }
  if (!(phase in cues)) return null
  const step = phase as keyof typeof cues
  const [cue, button] = cues[step]
  const role = step === 'hunt' ? 'Werewolves' : nightRoles[step]
  const actors = awake(game, step)
  const pair = doublePick(step)
  const pack = isPackStep(step)
  const firstPack = order.find(isPackStep)
  const extra = extraAvailable(game, step)
  const picks = targets(game)
  const ready = pair ? selected.length === 2 : selected.length > 0
  const showTargets = picks.length > 0
  const close = step === 'hunt' || (!pack && !(showTargets && (step === 'compare' || step === 'inspect')))
  const prefix = pack ? (firstPack === step ? 'Werewolves, wake up. ' : '') + (step === 'hunt' ? '' : role + ', ')
    : role + ', wake up. '
  function select(i: number) {
    if (!pair && step !== 'douse') pick([i])
    else if (selected.includes(i)) pick(selected.filter(s => s !== i))
    else pick([...selected.slice(-1), i])
  }
  const choose = (expose = false) => send({ type: 'choose', target: selected[0]!, second: selected[1], expose })
  const alpha = step === 'hunt' && actors.some(i => deck[i] === 'Alpha Werewolf')
  return <>{label}<h1>{role}</h1>
    <p className="wolf-cue">“{prefix}{cue}”</p>
    {actors.length > 0 && <p>Acting · {actors.map(i => village.names[i]).join(', ')}</p>}
    {actors.length > 0 && (step === 'gun' || step === 'block' || step === 'aim') &&
      <p className="note">Uses left · {2 - (game.used[step === 'aim' ? 'fire' : step] ?? 0)}</p>}
    {step === 'hunt' && game.rest === round && <p className="note">The pack is ill. Let them wake, then skip the attack.</p>}
    {alpha && <p className="note">Count {village.names[deck.indexOf('Alpha Werewolf')]} twice. The Alpha breaks a tie.</p>}
    {step === 'guard' && <p className="note">{game.guardWounded ? 'Wounded · the next hit is fatal.' : 'Armor intact · one free hit.'}</p>}
    {step === 'brew' && extra && <p className="note">Silently indicate the target to the Witch · {village.names[game.victim!]}</p>}
    {step === 'aim' && extra && <p className="note">Current mark · {village.names[game.aim!]}</p>}
    {step === 'douse' && extra && <p className="note">Doused · {game.doused.filter(i => !game.out.includes(i)).map(i => village.names[i]).join(', ')}</p>}
    {showTargets && <Choices game={game} selected={selected} pick={select}/>}
    {!showTargets && !extra && <p>No action available. Keep the cue and pause briefly.</p>}
    {close && <p>Then say “{role}, close your eyes.”</p>}
    {showTargets && !(step === 'vigil' && game.used.vigil) &&
      <Button className="primary" disabled={!ready} onClick={() => choose()}>{button}</Button>}
    {extra && step in extraMoves && <Button className="secondary night-extra" disabled={step === 'vigil' && !ready}
      onClick={() => step === 'vigil' ? choose(true) : send({ type: 'extra' })}>{extraMoves[step as keyof typeof extraMoves]}</Button>}
    {!showTargets && !extra ? <Button className="primary" onClick={next}>Continue</Button> :
      canPass(step) && <Button className="text" onClick={() => send({ type: 'pass' })}>Pass</Button>}
    {hide}
  </>
}

function isPackStep(step: keyof typeof nightRoles) {
  return step !== 'betray' && team(nightRoles[step]) === 'Pack'
}

function Vote({ game, send }: Props) {
  const [suspect, pick] = useState<number | null>(null)
  const [votes, count] = useState<number | null>(null)
  const [skip, setSkip] = useState(false)
  const eligible = voters(game)
  const alive = eligible.length
  const [failed, setFailed] = useState(false)
  const [hands, setHands] = useState<number[]>([])
  const needed = majority(game)
  const mayor = activeMayor(game)
  const [declare, setDeclare] = useState(false)
  const [mayorHand, setMayorHand] = useState(false)
  const weighted = (votes ?? 0) + Number(mayorHand)
  const enough = votes !== null && weighted >= needed
  if (declare) return <>
    <h1>Reveal the Mayor?</h1>
    <p>Confirm only if the Mayor has publicly asked to reveal. Their name will appear and their vote will permanently count twice while alive.</p>
    <Button className="primary" onClick={() => {
      send({ type: 'revealMayor' })
      setDeclare(false)
    }}>Confirm public reveal</Button>
    <Button className="text" onClick={() => setDeclare(false)}>Cancel</Button>
  </>
  return <>
    <p className="eyebrow">Day {game.round} · {alive} eligible</p>
    {skip ? <>
      <h1>No majority?</h1><p>Everyone still alive will enter the next night.</p>
      <Button className="primary" onClick={() => send({ type: 'skipDay' })}>End day without elimination</Button>
      <Button className="text" onClick={() => setSkip(false)}>Back to debate</Button>
    </> : suspect === null ? <>
      <h1>Who do you suspect?</h1>
      {failed && <p className="wolf-cue">No majority. Continue debate or end the day.</p>}
      <p>Discuss, then nominate a player. {game.shadow ? 'The moderator will count a secret show of hands.' : 'You need ' + needed + ' votes to eliminate someone.'}</p>
      {game.muted !== null && <p>{game.village.names[game.muted]} cannot speak or vote today.</p>}
      {mayor >= 0 && <p className="wolf-cue">{game.village.names[mayor]} · Mayor · 2 votes</p>}
      {game.village.enabled.includes('Mayor') && !game.mayorRevealed &&
        <Button className="text" onClick={() => setDeclare(true)}>Mayor declaration</Button>}
      <Choices game={game} selected={[]} pick={i => { setFailed(false); pick(i) }}/>
      <Button className="text" onClick={() => setSkip(true)}>End day without a majority</Button>
    </> : game.shadow ? <>
      <h1>{game.village.names[suspect]}</h1>
      <p>Moderator only. Ask everyone to close their eyes. Select each voter with a raised hand. The app weights the votes privately.</p>
      <div className="choices">{eligible.map(i => <Button className="secondary" key={i} aria-pressed={hands.includes(i)}
        onClick={() => setHands(hands.includes(i) ? hands.filter(h => h !== i) : [...hands,i])}>{game.village.names[i]}</Button>)}</div>
      <Button className="primary" onClick={() => {
        if (hands.reduce((n, i) => n + weight(game, i), 0) >= needed) {
          send({ type: 'vote', target: suspect, votes: hands.length, ballots: hands })
        } else { setHands([]); pick(null); setFailed(true) }
      }}>Count secret votes</Button>
      <Button className="text" onClick={() => { setHands([]); pick(null) }}>Back to debate</Button>
    </> : <>
      <h1>{game.village.names[suspect]}</h1>
      <p>Give them 30 seconds to defend themselves. Count the hands raised to vote them out.</p>
      <div className="wolf-votes" role="group" aria-label="Hands raised">
        {Array.from({ length: alive + 1 }, (_, i) => <Button className="secondary" key={i}
          aria-pressed={votes === i} onClick={() => { count(i); setMayorHand(mayor >= 0 && i === alive) }}>{i}</Button>)}
      </div>
      {mayor >= 0 && <label className="mayor-hand">
        <input type="checkbox" disabled={!votes || votes === alive} checked={mayorHand}
          onChange={e => setMayorHand(e.target.checked)}/>
        Mayor {game.village.names[mayor]} raised a hand (+1)
      </label>}
      <p aria-live="polite">{votes === null ? 'Select the vote count' : weighted + ' votes · ' + (enough ? 'Majority reached' : 'No majority')} · {needed} of {votingPower(game)} needed</p>
      <Button className="primary" disabled={!enough}
        onClick={() => votes !== null && send({ type: 'vote', target: suspect, votes, mayorHand })}>Confirm elimination</Button>
      <Button className="text" onClick={() => { pick(null); count(null); setMayorHand(false) }}>Back to debate</Button>
    </>}
  </>
}

function PrivateTurn({ game, send, exiting, muted }: Props) {
  const { village: { names, enabled }, phase, seat, roles } = game
  const role = roles[seat]!
  const [visible, setOpen] = usePrivateCard(exiting)
  const [plan, setPlan] = useState<Plan>({})
  const seats = participants(game)
  const label = phase === 'prepare' ? 'Role changes' : phase === 'turn' ? 'Night actions'
    : phase === 'briefing' ? 'Morning update' : 'Private vote'
  if (!visible) return <>
    <p className="eyebrow"><Icon name="lock" size={15}/>{label} · {seats.indexOf(seat)+1} of {seats.length}</p>
    <h1>Pass the phone to<br/><strong>{names[seat]}</strong></h1>
    <Ghost id={seat % 12}/>
    <p>Only {names[seat]} should see this turn.</p>
    <Button className="primary" onClick={() => { playSound('flip', muted); setOpen(true) }}>Open my turn</Button>
  </>
  const { step, targets, hunt, max, extra, optional, peek } = options(game)
  const choices = (list: number[], selected: number[], pick: (i: number) => void) =>
    <div className="choices">{list.map(i => <Button key={i} className="secondary" aria-pressed={selected.includes(i)}
      onClick={() => pick(i)}>{names[i]}</Button>)}</div>
  const power = (name: Plan['power'], text: string) =>
    <Button className="secondary" aria-pressed={plan.power === name} onClick={() =>
      setPlan({ hunt: plan.hunt, power: name, targets: name === 'expose' || !name ? plan.targets : [] })}>{text}</Button>
  const act = !!targets.length || extra
  const picks = plan.targets ?? []
  const checkMayor = role === 'Mayor' && !game.mayorRevealed && !game.peace && voters(game).includes(seat)
  return <div className="wolf-private">
    <p className="eyebrow">{label} · {names[seat]}</p>
    {phase === 'ballot' ? <>
      <h1>Who should leave?</h1>
      <p>Choose one player to vote out or abstain. Your choice stays private.</p>
      {choices(living(game), plan.vote == null ? [] : [plan.vote], vote => setPlan({ vote }))}
      <Button className="secondary" aria-pressed={plan.vote === null} onClick={() => setPlan({ vote: null })}>Abstain</Button>
    </> : <>
      <h1><span aria-hidden="true">{cards[role][1]}</span> {role}</h1>
      {phase !== 'prepare' && privateUpdates(game).map(line => <p className="wolf-cue" key={line}>{line}</p>)}
      {phase === 'briefing' ? <>
        <p>{roleGuide(role, enabled, true).day}</p>
        {checkMayor && <label className="mayor-hand"><input type="checkbox" checked={!!plan.declare}
          onChange={e => setPlan({ declare: e.target.checked })}/>Reveal me publicly as Mayor for a double vote</label>}
      </> : <>
        {!act && !hunt.length && <p>No action this turn. Take a moment, then hide the screen.</p>}
        {act && <section>
          <h2>{peek ? 'Peek at a player' : step && cues[step][1]}</h2>
          <p>{roleGuide(role, enabled, true).night}</p>
          {step === 'aim' && game.aim !== null && <p>Current mark · {names[game.aim]}</p>}
          {step === 'vigil' && extra && <>
            {!game.used.vigil && power(undefined, 'Shoot')}
            {power('expose', 'Reveal at dawn')}
          </>}
          {choices(targets, picks, i => setPlan({
            hunt: plan.hunt,
            power: step === 'vigil' && (plan.power === 'expose' || game.used.vigil) ? 'expose' : undefined,
            targets: picks.includes(i) ? picks.filter(j => i !== j) : [...picks, i].slice(-max),
          }))}
          {extra && step && step !== 'vigil' && step in extraMoves && power('extra', extraMoves[step as keyof typeof extraMoves])}
          {optional && power('pass', 'Pass')}
        </section>}
        {!!hunt.length && <section>
          <h2>Pack vote</h2>
          <p>Choose one victim. Most votes wins. A tie means no attack unless the Alpha backs a tied player.</p>
          {choices(hunt, plan.hunt === undefined ? [] : [plan.hunt], hunt => setPlan({ ...plan, hunt }))}
        </section>}
      </>}
    </>}
    <Button className="primary" disabled={!validPlan(game, plan)} onClick={() => {
      setOpen(false)
      playSound('hide', muted)
      send({ type: 'submit', plan })
    }}>Hide and pass <Icon name="arrow"/></Button>
    <Button className="text" onClick={() => setOpen(false)}>Hide screen</Button>
  </div>
}

function Round(props: Props) {
  useWakeLock()
  const { game, send, muted } = props
  const { phase, village, round, removed } = game
  const next = () => send({ type: 'next' })
  if (phase === 'deal') return <RoleCard {...props}/>
  if (phase === 'turn' || phase === 'prepare' || phase === 'briefing' || phase === 'ballot') return <PrivateTurn {...props}/>
  if (village.playingHost && phase === 'night') return <>
    <p className="eyebrow">Night {round} · {living(game).length} alive</p>
    <div className="wolf-symbol" aria-hidden="true">🌙</div>
    <h1>Pass in seating order</h1>
    {round === 1 && game.roles.includes('President') && <p className="wolf-cue">President · {village.names[game.roles.indexOf('President')]}. Keep them alive!</p>}
    <p>Everyone alive gets a private turn. Look away until you see your name. Hide the screen before passing. Check your messages after dawn.</p>
    <Button className="primary" onClick={next}><Icon name="lock"/>Start night</Button>
  </>
  if (village.playingHost && phase === 'vote') return <>
    <p className="eyebrow">Day {round} · {voters(game).length} eligible</p>
    <h1>Who do you suspect?</h1>
    <p>Debate together, then pass the phone to vote in private. More than half the voting power is needed. Without a majority, everyone stays.</p>
    {game.muted !== null && <p className="wolf-cue">{village.names[game.muted]} cannot speak or vote today.</p>}
    {activeMayor(game) >= 0 && <p className="wolf-cue">{village.names[activeMayor(game)]} · Mayor · 2 votes</p>}
    <Button className="primary" onClick={next}>Start private vote</Button>
    <Button className="text" onClick={() => send({ type: 'skipDay' })}>End day without a vote</Button>
  </>
  if (phase === 'night') return <>
    <p className="eyebrow">Night {round} · {living(game).length} alive</p>
    <div className="wolf-symbol" aria-hidden="true">🌙</div>
    <h1>Over to {village.moderator}</h1>
    {round === 1 && game.roles.includes('President') && <p className="wolf-cue">Announce the President · {village.names[game.roles.indexOf('President')]}. Keep them alive!</p>}
    <p>Moderator, keep the phone facing you. Read only the quoted cues aloud.</p>
    <p className="wolf-cue">“Everyone, close your eyes and tap your knees softly. Stay quiet until morning.”</p>
    <Button className="primary" onClick={next}><Icon name="lock"/>Start night</Button>
  </>
  if (phase === 'vote') return <Vote {...props}/>
  if (phase === 'dawn' || phase === 'dusk') {
    const dawn = phase === 'dawn'
    const won = winner(game)
    const lost = game.deaths.map(i => village.names[i]).join(', ')
    const skipVote = game.peace || !voters(game).length
    return <>
      <p className="eyebrow">{dawn ? 'Dawn' : 'Dusk'} · Day {round} · {living(game).length} alive</p>
      <div className="wolf-symbol" aria-hidden="true">{dawn ? '🌅' : '🌌'}</div>
      <h1>{removed !== null ? lost + (game.deaths.length > 1 ? ' are out' : ' is out') :
        dawn ? 'Everyone survived!' : 'No one was voted out'}</h1>
      <p>{dawn && !village.playingHost && 'Everyone, open your eyes. '}{removed !== null
        ? 'Eliminated players stay silent and keep their roles secret.'
        : dawn ? 'No one fell during the night.' : 'The village heads into another night.'}</p>
      {game.news.map(message => <p className="wolf-cue" key={message}>{message}</p>)}
      <Button className="primary" onClick={() => {
        playSound(won ? won === 'Werewolves' ? 'imposters' : 'crew' : 'turn', muted)
        next()
      }}>{won ? 'Reveal winner' : dawn ? village.playingHost ? 'Check private updates' : skipVote ? 'End day without voting' : 'Discuss and vote' : 'Next night'} <Icon name="arrow"/></Button>
    </>
  }
  return <Night {...props}/>
}

export function Werewolf(props: Props) {
  const { game, send, muted } = props
  const { village, phase, roles: deck } = game
  function start() {
    playSound('start', muted)
    send({ type: 'deal', roles: dealRoles(village) })
  }
  if (phase === 'setup') return <Setup village={village} update={village => send({ type: 'configure', village })} start={start}/>
  if (phase !== 'results') return <Round {...props}/>
  const won = winner(game)
  return <>
    <p className="eyebrow">Game over · Day {game.round}</p>
    <h1>{won === 'Draw' ? 'Draw' : won === 'Werewolves' || won === 'Villagers' || won === 'Lovers'
      ? won + ' win!' : 'The ' + won + ' wins!'}</h1>
    {won && won in cards && <p>{village.names[deck.indexOf(won as Role)]}</p>}
    {game.bonds.length > 0 && <p>Linked · {game.bonds.map(i => village.names[i]).join(' & ')}</p>}
    {game.sect.length > 0 && <p>Recruited · {game.sect.map(i => village.names[i]).join(', ')}</p>}
    <table className="wolf-results">
      <thead><tr><th>Player</th><th>Role</th><th>Status</th></tr></thead>
      <tbody>{deck.map((role, i) => <tr key={i}>
        <th>{village.names[i]}</th><td>{cards[role][1]} {role}</td><td>{game.out.includes(i) ? 'Out' : 'Alive'}</td>
      </tr>)}</tbody>
    </table>
    <Button className="primary" onClick={start}><Icon name="loop"/>Play again</Button>
    <Button className="text" onClick={() => send({ type: 'setup' })}>Back to setup</Button>
  </>
}

export function WerewolfRules() {
  return <ol className="guide">
    <li><b>Gather 6–17 people.</b> Pick Host plays to give everyone a role, or choose a dedicated moderator plus 6–16 players.</li>
    <li><b>Build a deck.</b> Start with Classic or Advanced. Browse roles to add powers, set the pack size and sit in roster order. Mason adds two cards.</li>
    <li><b>Host plays.</b> Pass in order for private night actions, morning updates and ballots. Wolves vote separately. A tie cancels the hunt unless the Alpha backs a tied choice. Role changes get a separate pass before actions.</li>
    <li><b>Dedicated moderator.</b> Close your eyes and wake only on cue. The moderator records silent choices and gives private updates. Keep calling inactive roles so deaths stay secret.</li>
    <li><b>Day.</b> Announce the outcome. Eliminated players stay silent. Survivors debate, nominate and vote. More than half of the available voting power is required.</li>
    <li><b>Win.</b> Stop all wolves, killers and the sect to save the village. The pack needs parity and no rival killer. Protect the President. Check each solo card for its own victory condition.</li>
  </ol>
}
