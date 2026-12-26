import { decks } from './decks'

export function HigherLowerRules() {
  return <>
    <ol className="guide">
      <li><b>Compare.</b> The top card shows its number. Guess if the bottom card’s number is higher or lower. Then that card moves up and a new one appears.</li>
      <li><b>Hot Streak.</b> Keep going until you miss. The numbers get closer as your streak grows. The longest streak wins.</li>
      <li><b>Last One Standing.</b> One guess, then pass the phone. Each miss costs a life. The last player with a life wins.</li>
      <li><b>Betting.</b> Everyone starts with 100 points and bets on each guess: 10, 25, 50 or all in. The most points at the end wins. At zero, you’re out.</li>
      <li><b>No patterns.</b> A coin flip decides whether the answer is higher or lower, so always picking the same one won’t save you.</li>
    </ol>
    <p className="note">Numbers are rounded and were checked in December 2026.</p>
    <ul className="hl-sources">{decks.filter(d => d.audience !== 'adult').map(d => <li key={d.id}><b>{d.name}:</b> {d.source}</li>)}</ul>
  </>
}
