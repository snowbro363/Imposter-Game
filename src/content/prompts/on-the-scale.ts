import type { Audience } from '../schema'

// On the Scale spectra. Each one is a scale with two ends. The clue-giver names something that sits at a
// hidden spot between them, so both ends need lots of things in between: avoid yes/no pairs.

/** Left end, right end. The pair is also the card's id, so keep pairs unique across every pack. */
export type Spectrum = readonly [left: string, right: string]

export interface SpectrumPack {
  id: string
  name: string
  emoji: string
  audience?: Audience
  spectra: Spectrum[]
}

const classic: SpectrumPack = {
  id: 'classic', name: 'Classic', emoji: '🎯', spectra: [
    ['Cold', 'Hot'], ['Underrated', 'Overrated'], ['Useless', 'Useful'], ['Boring', 'Exciting'],
    ['Cheap', 'Expensive'], ['Tiny', 'Huge'], ['Soft', 'Hard'], ['Quiet', 'Loud'],
    ['Easy to make', 'Hard to make'], ['Bad habit', 'Good habit'], ['Smells bad', 'Smells good'],
    ['Old-fashioned', 'Modern'], ['Kid-friendly', 'For adults only'], ['Scary', 'Cute'],
    ['Ugly', 'Beautiful'], ['Overpriced', 'Worth every peso'], ['Rare', 'Common'],
    ['Easy to spell', 'Hard to spell'], ['Weak', 'Strong'], ['Slow', 'Fast'],
    ['Forgettable', 'Unforgettable'], ['Dangerous', 'Safe'], ['Messy', 'Neat'],
    ['Needs no talent', 'Needs a lot of talent'], ['Bad movie', 'Great movie'],
    ['Sad song', 'Happy song'], ['Unhealthy', 'Healthy'], ['Smooth', 'Rough'],
    ['Light', 'Heavy'], ['Normal pet', 'Weird pet'], ['Dry', 'Wet'],
    ['Villain', 'Hero'], ['Easy job', 'Hard job'], ['Short-lived', 'Lasts forever'],
    ['Low-effort gift', 'Thoughtful gift'], ['Bad superpower', 'Great superpower'],
    ['Bad at parties', 'Life of the party'], ['Basic', 'Fancy'],
    ['Fact', 'Myth'], ['Ordinary', 'Magical'], ['Snack', 'Full meal'],
    ['Calm', 'Chaotic'], ['Mainstream', 'Niche'], ['Overhyped', 'Lives up to the hype'],
    ['Fragile', 'Indestructible'], ['Bad smell to wake up to', 'Best smell to wake up to'],
    ['Introvert hobby', 'Extrovert hobby'], ['Trash', 'Treasure'],
    ['Easy to draw', 'Hard to draw'], ['Bad name for a dog', 'Great name for a dog'],
    ['Lazy', 'Productive'], ['Cringe', 'Cool'], ['Mild', 'Spicy'],
    ['Better alone', 'Better with friends'], ['Normal to collect', 'Weird to collect'],
  ],
}

const pinoy: SpectrumPack = {
  id: 'pinoy', name: 'Pinoy', emoji: '🍚', spectra: [
    ['Not Pinoy', 'Pinoy-coded'], ['Healthy', 'Sarap'], ['Pang-mayaman', 'Pang-masa'],
    ['Probinsya vibes', 'Manila vibes'], ['Pang-Lola', 'Pang-Gen Z'], ['Malas', 'Swerte'],
    ['Nakakahiya', 'Proud moment'], ['Bawal sa handaan', 'Must-have sa handaan'],
    ['Walang lasa', 'Malasa'], ['Hindi mabenta', 'Bentang-benta'], ['Easy pasalubong', 'Hassle pasalubong'],
    ['Hindi Pasko', 'Super Pasko'], ['Tipid', 'Gastos'], ['Pang-umaga', 'Pang-midnight'],
    ['Kalye food', 'Restaurant food'], ['Tahimik na kapitbahay', 'Maingay na kapitbahay'],
    ['Pinoy teleserye plot', 'Hollywood movie plot'], ['Hindi kailangan ng kanin', 'Kailangan ng kanin'],
    ['Sablay na regalo sa ninong', 'Perfect na regalo sa ninong'], ['Mabilis ma-traffic', 'Laging maluwag'],
    ['Walang tsismis', 'Puno ng tsismis'], ['Pang-OFW balikbayan box', 'Never sa balikbayan box'],
    ['Corny banat', 'Smooth banat'], ['Wholesome videoke song', 'Hugot videoke song'],
    ['Madaling i-commute', 'Mahirap i-commute'], ['Pang-merienda', 'Pang-ulam'],
    ['Feeling rich', 'Feeling broke'], ['Low-key Pinoy habit', 'Obvious Pinoy habit'],
    ['Hindi takot si Nanay', 'Takot na takot si Nanay'], ['Pang-reunion', 'Pang-solo'],
    ['Overrated na pasyalan', 'Underrated na pasyalan'], ['Madaling lutuin', 'Pang-fiesta lang'],
    ['Pang-tag-ulan', 'Pang-tag-init'], ['Kanto', 'Mall'], ['Bagets', 'Tito/Tita'],
    ['Sinungaling na excuse', 'Valid na excuse'], ['Masarap kahit malamig', 'Masarap lang pag mainit'],
    ['Tamang Pinoy time', 'Laging on time'], ['Pang-jeep', 'Pang-Grab'],
    ['Hindi pamahiin', 'Matinding pamahiin'], ['Pang-kanto na kanta', 'Pang-concert na kanta'],
    ['Pang-sari-sari store', 'Pang-grocery'], ['Lutong bahay', 'Fast food'],
    ['Easy na ulam', 'Effort na ulam'], ['Hindi nakakabusog', 'Sobrang nakakabusog'],
  ],
}

const barkada: SpectrumPack = {
  id: 'barkada', name: 'Barkada & Pop', emoji: '🎤', spectra: [
    ['Red flag', 'Green flag'], ['Main character', 'Side character'], ['Unproblematic', 'Problematic'],
    ['Flop', 'Iconic'], ['Ghosting-level rude', 'Totally fine'], ['Normal crush', 'Weird crush'],
    ['Best first-date idea', 'Worst first-date idea'], ['Group chat hero', 'Group chat villain'],
    ['Low-key flex', 'Major flex'], ['Before it was cool', 'After it was cool'],
    ['Worst karaoke pick', 'Best karaoke pick'], ['Soft launch', 'Hard launch'],
    ['Easy to binge', 'Hard to binge'], ['Dying trend', 'Rising trend'],
    ['Safe to post', 'Never post this'], ['Overthinker', 'Go with the flow'],
    ['Boomer', 'Gen Alpha'], ['Delulu', 'Realistic'], ['NPC energy', 'Main character energy'],
    ['Wholesome', 'Unhinged'], ['Easy to forgive', 'Unforgivable'], ['Cheugy', 'Slay'],
    ['Pang-day one friend', 'Pang-bagong friend'], ['Worst roommate habit', 'Best roommate habit'],
    ['Overshare', 'Mysterious'], ['Fake deep', 'Actually deep'], ['Bad apology', 'Good apology'],
    ['Song to cry to', 'Song to dance to'], ['Pang-libing na kanta', 'Pang-kasal na kanta'],
    ['Gatekeep', 'Gate-open'],
  ],
}

const adult: SpectrumPack = {
  id: 'after-dark', name: 'After Dark', emoji: '🌙', audience: 'adult', spectra: [
    ['Bad pickup line', 'Smooth pickup line'], ['Not flirting', 'Definitely flirting'],
    ['Light drinker', 'Lasenggo'], ['Unsexy', 'Sexy'], ['Sober idea', 'Lasing idea'],
    ['Okay to text your ex', 'Never text your ex'], ['Bad date outfit', 'Hot date outfit'],
    ['PG', 'R-18'], ['Situationship', 'Relationship'], ['Turn-off', 'Turn-on'],
    ['Wholesome inuman', 'Wild inuman'], ['Cute nickname', 'Cringe nickname'],
    ['Innocent emoji', 'Suggestive emoji'], ['Too early to say I love you', 'Took too long'],
    ['Bad hangover cure', 'Best hangover cure'], ['Rebound', 'The one'],
    ['Lowkey thirsty', 'Obviously thirsty'], ['Boring kiss', 'Unforgettable kiss'],
    ['Safe to drunk-text', 'Delete their number'], ['Clean joke', 'Green joke'],
    ['First-date topic', 'Third-month topic'], ['Harmless flirt', 'Dangerous flirt'],
    ['Not a dealbreaker', 'Total dealbreaker'], ['Mild crush', 'Full-on landi'],
    ['Pang-pamilya na kwento', 'Pang-barkada lang na kwento'],
  ],
}

export const spectrumPacks: SpectrumPack[] = [classic, pinoy, barkada, adult]

/** The card's id for bag history. */
export const spectrumId = ([left, right]: Spectrum) => left + ' ↔ ' + right
