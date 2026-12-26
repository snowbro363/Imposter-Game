import type { Audience } from '../schema'

// On the Scale spectra. Each one is a scale with two ends. The clue-giver names something that sits at a
// hidden spot between them, so both ends need lots of things in between: avoid yes/no pairs.
//
// The argument is the game: prefer scales where friends will disagree ("Petty crime" to "Life sentence").
// Classic stays family-safe. The other packs may swear and go dark; sexual scales belong in After Dark.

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
    ['Cold', 'Hot'], ['Underrated', 'Overrated'], ['Useless', 'Useful'], ['Cheap', 'Expensive'],
    ['Tiny', 'Huge'], ['Smells bad', 'Smells good'], ['Scary', 'Cute'], ['Ugly', 'Beautiful'],
    ['Overpriced', 'Worth every cent'], ['Forgettable', 'Unforgettable'], ['Dangerous', 'Safe'],
    ['Villain', 'Hero'], ['Bad movie', 'Great movie'], ['Easy job', 'Hard job'],
    ['Bad superpower', 'Great superpower'], ['Trash', 'Treasure'], ['Cringe', 'Cool'], ['Calm', 'Chaotic'],
    ['Snack', 'Full meal'], ['Normal pet', 'Weird pet'], ['Better alone', 'Better with friends'],
    ['Normal to collect', 'Weird to collect'], ['Overhyped', 'Lives up to the hype'],
    ['Dies first in a horror movie', 'Survives the whole movie'],
    ['Useless in a zombie apocalypse', 'Lifesaver in a zombie apocalypse'],
    ['You could beat it in a fight', 'It would destroy you'], ['Worst last meal', 'Best last meal'],
    ['Worst thing to step on barefoot', 'Best thing to step on barefoot'],
    ['Terrible thing to be allergic to', 'Fine thing to be allergic to'],
    ['Terrible name for a baby', 'Great name for a baby'], ['Bad name for a pirate', 'Great name for a pirate'],
    ['Terrible gift for your boss', 'Perfect gift for your boss'],
    ['Rich people problem', 'Broke people problem'], ['Sounds fake but true', 'Sounds true but fake'],
    ['Waste of money', 'Best money ever spent'], ['Boring way to get famous', 'Insane way to get famous'],
    ['Fun for five minutes', 'Fun forever'], ['Worst roommate in history', 'Best roommate in history'],
    ['Terrible thing to lose', 'Good riddance'], ['Overreaction', 'Fair reaction'],
    ['Something you’d do for free', 'Something you’d need a million for'], ['Quiet flex', 'Obnoxious flex'],
    ['Bad thing to hear at 3 a.m.', 'Nice thing to hear at 3 a.m.'],
    ['Terrible thing to put on pizza', 'Great thing to put on pizza'],
    ['Tastes worse than it looks', 'Tastes better than it looks'],
    ['Bad place to fall asleep', 'Great place to fall asleep'],
    ['Bad person to be stuck in an elevator with', 'Great person to be stuck in an elevator with'],
    ['Kids love it', 'Kids cry'], ['Easy to explain to an alien', 'Impossible to explain to an alien'],
    ['Would survive the dinosaurs', 'Eaten immediately'], ['Lazy genius', 'Hardworking idiot'],
    ['Terrible first word for a baby', 'Legendary first word for a baby'],
    ['Worst thing to be reincarnated as', 'Best thing to be reincarnated as'],
    ['Bad excuse for being late', 'Great excuse for being late'], ['Sad song', 'Party song'],
  ],
}

const dark: SpectrumPack = {
  id: 'barkada', name: 'Dark Humor', emoji: '💀', spectra: [
    ['Red flag', 'Green flag'], ['Unproblematic', 'Problematic'], ['Flop', 'Iconic'],
    ['Worst first-date idea', 'Best first-date idea'], ['Group chat hero', 'Group chat villain'],
    ['Worst karaoke pick', 'Best karaoke pick'], ['Safe to post', 'Never post this'], ['Wholesome', 'Unhinged'],
    ['Easy to forgive', 'Unforgivable'], ['Bad apology', 'Good apology'], ['Delulu', 'Realistic'],
    ['Petty crime', 'Life sentence'], ['Not worth jail time', 'Worth every year in jail'],
    ['Terrible murder weapon', 'Excellent murder weapon'],
    ['Bad place to hide a body', 'Perfect place to hide a body'],
    ['Terrible last words', 'Legendary last words'], ['Bad song for a funeral', 'Perfect song for a funeral'],
    ['Fine at a funeral', 'Gets you thrown out of the funeral'], ['Dumb way to die', 'Badass way to die'],
    ['Small lie', 'Friendship-ending lie'], ['Too soon to joke about', 'Old enough to joke about'],
    ['Pity them', 'They deserved it'], ['Mildly annoying', 'Makes you want to commit a crime'],
    ['Going to heaven', 'Straight to hell'], ['Slightly weird hobby', 'Definitely a serial killer'],
    ['Bad cult leader', 'You’d join that cult'], ['Forgivable in an ex', 'Burn their things'],
    ['Healthy way to cope', 'Absolutely not healthy'], ['Small talk', 'Trauma dump'],
    ['Harmless prank', 'Call a lawyer'], ['Fine to steal', 'Never steal this'],
    ['Okay to say to your boss', 'Fired on the spot'], ['Sober behavior', 'Drunk behavior'],
    ['Would help you move a sofa', 'Would help you move a body'],
    ['Bad thing to find in your bed', 'Nice thing to find in your bed'], ['Mild insult', 'Fight me outside'],
    ['Cheap thrill', 'Expensive mistake'], ['Not actually a scam', 'Total scam'],
    ['You’d tell your mom', 'You’d take it to the grave'], ['Socially acceptable', 'Should be illegal'],
    ['Pay them back today', 'They’re never seeing that money'], ['Harmless ghost', 'Move out tonight'],
    ['Safe street food', 'Straight to the hospital'], ['Boring funeral', 'Better than most birthdays'],
    ['Honest politician', 'Belongs in prison'], ['Chill night out', 'Ends in an ambulance'], ['Side character', 'Main villain'],
    ['Only happens in soap operas', 'Happened in my family'], ['Cheap but good', 'Cheap because it’s garbage'],
    ['Nobody would notice', 'Obviously fake'], ['Quiet neighbor', 'Neighbor from hell'], ['Sweet aunt', 'Evil aunt'],
    ['Mom would approve', 'Mom would disown you'], ['Fixes the apology', 'Makes it so much worse'],
    ['Let it go', 'Take them to court'], ['Settle it with a talk', 'Settle it with fists'],
    ['Once in a lifetime', 'Every single day'], ['Worth getting fired for', 'Not worth losing your job'],
    ['Good way to break up', 'Evil way to break up'], ['Fun drunk', 'Terrifying drunk'],
    ['Easy to clean up', 'Burn the whole house down'], ['Weak curse', 'Ruins your whole bloodline'],
    ['Cute stalking', 'Call the police'], ['Good reason to cry', 'Get over it'],
    ['You’d survive it', 'Closed casket'],
  ],
}

const adult: SpectrumPack = {
  id: 'after-dark', name: 'After Dark', emoji: '🌙', audience: 'adult', spectra: [
    ['Turn-off', 'Turn-on'], ['Unsexy', 'Sexy'], ['Not flirting', 'Definitely flirting'],
    ['Sober idea', 'Drunk idea'], ['Okay to text your ex', 'Never text your ex'], ['Clean joke', 'Dirty joke'],
    ['Rebound', 'The one'], ['Innocent emoji', 'Filthy emoji'], ['Vanilla', 'Kinky as hell'],
    ['Bad place to have sex', 'Great place to have sex'], ['Fine to say in bed', 'Ends the sex immediately'],
    ['Terrible song for sex', 'Perfect song for sex'], ['Sexy accent', 'Instantly dry'],
    ['Bad safe word', 'Great safe word'], ['Boring kiss', 'Life-ruining kiss'],
    ['Terrible sex position name', 'Great sex position name'], ['Safe to use in bed', 'Straight to the ER'],
    ['Fine to moan', 'Never moan this'], ['One-night stand', 'Marry them'],
    ['Forgivable cheating', 'Set the car on fire'], ['Private', 'Post it on OnlyFans'],
    ['Awkward to walk in on', 'Traumatizing to walk in on'], ['Not a sex toy', 'Basically a sex toy'],
    ['Worst job for a hot person', 'Hottest job'], ['Tell your friends', 'Take it to the grave'],
    ['Bad stripper song', 'Great stripper song'], ['Quickie', 'All night long'],
    ['Foreplay', 'Already cheating'], ['Bad thing to wear to bed', 'Best thing to wear to bed'],
    ['Low body count behavior', 'High body count behavior'], ['Not worth the hangover', 'Worth the hangover'],
    ['Romantic', 'Restraining order'], ['Too hot to be single', 'Single for a reason'],
    ['Cute pet name', 'Never call me that again'], ['Soft launch', 'Leaked video'],
  ],
}

export const spectrumPacks: SpectrumPack[] = [classic, dark, adult]

/** The card's id for bag history. */
export const spectrumId = ([left, right]: Spectrum) => left + ' ↔ ' + right
