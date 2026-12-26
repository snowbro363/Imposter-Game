import { universes } from '../../content/universes'

export function CharacterDraftRules() {
  return <>
    <ol className="guide">
      <li><b>Roll and stop.</b> Tap Roll and characters fly past. Tap Stop to land on one. With Pick 1 of 3, you choose from three.</li>
      <li><b>Build a Hero.</b> Lock each character into Strength, Speed, Intellect, Durability, Powers or Fighting. You only get their rating for that slot, and you can’t move them later.</li>
      <li><b>Team Draft.</b> Fill five roles. Turn order reverses each round, and a drafted character is gone for everyone. Teammates who belong together, like X-Men or One Piece, add 5 points for each extra member.</li>
      <li><b>Who’s Better.</b> Two players get a character each and a question. Argue your side, then everyone else votes. Most wins takes it.</li>
      <li><b>Blind Ranking.</b> Rank five characters one at a time without knowing who’s next. You get 10 points for every pair in the right order.</li>
      <li><b>Luck.</b> Balanced luck gives everyone the same mix of strong and weak characters in a random order, so placing them well is what wins. Random can give you anyone.</li>
      <li><b>Who decides?</b> Let the ratings score the lineups, or choose Friends to argue it out and vote.</li>
    </ol>
    <p className="note">The ratings are this game’s own opinions, so feel free to disagree out loud.</p>
    {universes.map(u => <p className="note" key={u.id}>{u.credit}</p>)}
  </>
}
