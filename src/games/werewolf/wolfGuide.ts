import { team, type Role, type Specialty } from './wolfRoles'

interface Instructions {
  night: string
  day?: string
  goal?: string
}

const sleep = 'Keep your eyes closed. You have no night action.'

// The setup catalog stays short. These instructions are for the person holding the card.
const instructions: Record<Role, Instructions> = {
  Werewolf: {
    night: 'Open your eyes when the moderator calls the wolves. Find your packmates and silently point to one non-wolf to attack together.',
  },
  'Alpha Werewolf': {
    night: 'Wake with the pack and point to a victim. Your choice counts twice. If the hunt ends in a tie, you choose between the tied targets.',
    day: 'Blend in and vote with the village. Your Alpha power only doubles your vote during the hunt.',
  },
  'Junior Werewolf': {
    night: 'Before the hunt, point to a non-wolf. If you die, your most recent target dies too. Then help the pack choose a victim.',
  },
  'Nightmare Werewolf': {
    night: 'Before the hunt, point to a non-wolf to block their night action, or pass. You can do this twice per game. Then hunt with the pack.',
  },
  'Shadow Wolf': {
    night: 'Wake with the pack. Once per game, signal the moderator to make the coming day’s vote secret. Then help choose a victim.',
    day: 'On the day you chose, everyone votes with closed eyes. Each wolf’s vote counts twice.',
  },
  Sorcerer: {
    night: 'Before the hunt, point to a non-wolf. The moderator tells you if they are a Seer, Aura Seer or Seer Apprentice. Then hunt with the pack.',
  },
  'Wolf Seer': {
    night: 'Point to one non-wolf before the hunt. The moderator shows the pack that player’s exact role. Use it to choose a victim together.',
  },
  'Wolf Shaman': {
    night: 'Point to a non-wolf before the hunt. Village investigators will read them as a wolf for this night only. Then hunt with the pack.',
  },
  'Lone Wolf': {
    night: 'Hunt with the pack. On nights 2, 4, 6 and so on, the moderator calls you again. You may attack one other wolf or pass.',
    day: 'Keep your identity secret. You can vote against other wolves.',
  },
  Villager: {
    night: sleep,
    day: 'Ask who people suspect and why. Compare their stories, then vote for the person you think is a wolf.',
  },
  'Amulet Holder': {
    night: 'Point to yourself or another player to wear the amulet for one night. It blocks one attack, then breaks. If unused, you can choose again tomorrow night.',
  },
  'Aura Seer': {
    night: 'Point to another player. A dark reading suggests a wolf, light suggests the village, and unclear suggests a solo player or sect member.',
    day: 'Use the reading to guide the vote. Listen for stories that contradict what you learned.',
  },
  Avenger: {
    night: 'Each night, point to another player. If you die for any reason, your most recent choice dies too.',
    day: 'Be careful who you mark. If the village votes you out, your target also dies.',
  },
  'Beast Hunter': {
    night: 'Point to yourself or someone else to set a trap. If it catches the pack, it saves the target and kills the first living wolf in seat order. It works once.',
  },
  Bodyguard: {
    night: 'Choose another player to guard. You take attacks aimed at either of you. The first hit wounds you. The second kills you instead of the person you guard.',
  },
  Cupid: {
    night: 'On the first night, point to two other players to link them. If one dies, the other dies too. You have no further night action.',
    day: 'Help the couple survive. They can belong to different teams.',
    goal: 'You win with the village, or with the couple if they are the last two alive or only you remain with them.',
  },
  'Cursed Human': {
    night: 'Start with your eyes closed. If the wolves attack you and no one protects you, you become a Werewolf. The moderator will tell you privately.',
    day: 'Vote with your current team. After you change sides, keep it secret and wake with the pack from the next night.',
    goal: 'Win with the village until you change sides. Once you become a wolf, you win with the pack.',
  },
  Detective: {
    night: 'Point to two other players. Thumbs up means they appear to be on the same team. Thumbs down means different teams.',
    day: 'Compare the result with their stories. Two players can match because both are wolves or both are villagers.',
  },
  Doctor: {
    night: 'Each night, point to one living player, including yourself. You block attacks against that person until morning.',
    day: 'Help find the wolves. Your protection cannot stop a daytime vote.',
  },
  Drunk: {
    night: sleep,
    day: 'On days 1 and 2, communicate only with gestures. You can still vote. Starting on day 3, you can speak normally.',
  },
  'Grave Robber': {
    night: 'Once per game, choose a dead player to take their card, or pass. You inherit their remaining powers. You cannot take the President, Mason or Headhunter card.',
    day: 'Follow your current role. After a swap, the moderator will tell you your new role privately.',
    goal: 'You start on the village team. Once you take a card, follow that role’s win condition.',
  },
  'Grumpy Grandma': {
    night: 'Choose another player to silence for the next day, or pass. You cannot silence the same person two nights in a row.',
    day: 'Your target cannot speak or vote today. They can still be voted out.',
  },
  Gunner: {
    night: 'You have two shots for the whole game. Each night, point to one player to shoot or pass. You can hit a teammate, so choose carefully.',
    day: 'After a shot, the moderator announces that you are the Gunner. Explain your choice to the village.',
  },
  'Handsome Prince': {
    night: sleep,
    day: 'The first time the village votes you out, the moderator reveals your role and you survive. A second vote can eliminate you.',
  },
  Hunter: {
    night: 'Point to another player each night. If the pack kills you, your most recent target dies too.',
    day: 'Help identify wolves. If the village votes you out, your target survives.',
  },
  Idiot: {
    night: sleep,
    day: 'The first time the village votes you out, you survive and your role becomes public. You can still speak, but you lose your vote for the rest of the game.',
  },
  'Leprous Human': {
    night: 'Keep your eyes closed. If the wolves kill you, they must skip their hunt the following night.',
    day: 'Debate and vote while alive. Your ability only triggers when the pack kills you.',
  },
  'Little Girl': {
    night: 'You may briefly peek while the wolves hunt to see who is awake. Be discreet. If they spot you, they can choose you as their victim.',
    day: 'Use what you saw to guide the vote without giving away how you know.',
  },
  Lycan: {
    night: 'Keep your eyes closed. You appear to be a wolf when village investigators check you.',
    day: 'You are loyal to the village. Explain that a wolf reading on you is misleading and help find the real wolves.',
  },
  'Mad Scientist': {
    night: 'Keep your eyes closed. If you die, the nearest living player on each side of you in the seating order dies too.',
    day: 'Sit in the order shown on the player list. Your ability also triggers if the village votes you out.',
  },
  Marksman: {
    night: 'Mark another player. On a later night, fire at your mark, replace it or pass. You have two shots. If you shoot a village teammate, the shot hits you instead.',
  },
  Mason: {
    night: 'Keep your eyes closed. The player named on your card is the other Mason. You both start on the village team.',
    day: 'Compare your suspicions with your fellow Mason. You can trust their starting role without announcing it.',
  },
  Mayor: {
    night: sleep,
    day: 'Before nominations, you may tell everyone you are the Mayor. Ask the moderator to confirm. From then on, your vote counts twice whenever you can vote.',
  },
  'Naughty Boy': {
    night: 'On night 1, point to two other players to swap their roles. The President, Masons, Headhunter and the Headhunter’s target cannot be swapped.',
    day: 'Remember who switched. Their powers and teams may have changed, even if their stories stayed the same.',
  },
  Necromancer: {
    night: 'Once per game, point to an eliminated village member to bring them back at dawn. You can pass. Linked lovers and sect members cannot return.',
  },
  Pacifist: {
    night: 'Once per game, point to another player to learn their exact role privately and cancel the coming vote. Pass to save this power.',
    day: 'After you use your power, nobody can be voted out that day. Use your information in the next debate.',
  },
  President: {
    night: 'Keep your eyes closed. The moderator announces your identity before the first night.',
    day: 'Help find the wolves and ask protectors to keep you safe. If you die, the village loses.',
  },
  Priest: {
    night: 'Once per game, point to someone to test them with holy water. If they are a wolf, they die. Otherwise you die. You can pass until you are sure.',
  },
  'Red Lady': {
    night: 'Visit another player or stay home. A visit keeps you safe from the pack, but you die if your host is a wolf, Serial Killer or Arsonist, or if they die that night.',
  },
  Seer: {
    night: 'Each night, point to one other player. The moderator gives a thumbs up for a wolf and a thumbs down for anyone else.',
    day: 'Use what you learned to guide the vote. Revealing your role could make you the wolves’ next target.',
  },
  'Seer Apprentice': {
    night: 'Wait until there is no living Seer. When the moderator calls you to investigate, point to one other player. Thumbs up means wolf, down means non-wolf.',
  },
  'Sect Hunter': {
    night: 'Point to someone you suspect is in the sect. If they are a member, they die. Finding the leader also eliminates the followers.',
  },
  'Tough Guy': {
    night: 'Keep your eyes closed. A lethal night attack wounds you instead of killing you immediately.',
    day: 'If wounded, you can still speak and vote today. You die at dusk, even if nobody is voted out.',
  },
  Vigilante: {
    night: 'You have one shot and one public reveal. Point to a player and signal which power to use, or pass. Use only one power per night.',
    day: 'If you chose to reveal, the moderator announces that player’s exact role at dawn.',
  },
  Witch: {
    night: 'You have one healing potion and one poison for the whole game. Signal to save the wolves’ victim, point to another player to poison them, or pass. Use only one potion per night.',
  },
  Arsonist: {
    night: 'Point to one or two new players to douse them, or signal to ignite everyone you previously doused. You cannot do both in one night.',
    day: 'Hide your identity and try to get other threats voted out.',
  },
  Fool: {
    night: sleep,
    day: 'Make yourself look suspicious enough to get voted out. Keep your real objective secret.',
    goal: 'Win alone if the village votes you out. Dying at night or from another player’s power does not count.',
  },
  Headhunter: {
    night: sleep,
    day: 'Persuade the village to vote out the target named on this card. Keep your objective secret.',
    goal: 'Stay alive until your target is voted out. If they die another way, you join the village instead.',
  },
  'Sect Leader': {
    night: 'Point to one other player to recruit them. Only village members other than the President can join. Recruits keep their powers.',
    day: 'Protect your followers and hide your identity. If you die, your followers die too.',
    goal: 'Win with your followers when everyone still alive belongs to the sect.',
  },
  'Serial Killer': {
    night: 'Each night, point to one other player to attack them. You act independently of the wolves.',
    day: 'Blend in and vote against anyone who threatens your survival.',
  },
}

function winCondition(role: Role, enabled: readonly Specialty[]) {
  const president = enabled.includes('President')
  const killers = enabled.filter(r => r === 'Arsonist' || r === 'Serial Killer')
  if (role === 'Arsonist' || role === 'Serial Killer') {
    const rival = killers.find(r => r !== role)
    return (rival ? 'Outlive the ' + rival + '. ' : '') + 'Survive to the final two.'
      + (president ? ' You also win if the President and all wolves die while you’re the only killer left.' : '')
  }
  if (role === 'Sect Leader' && president) {
    return 'Recruit every survivor, or outlive the President, all wolves and any solo killers.'
  }
  const special = instructions[role].goal
  if (special) return special
  const threats = killers.map(r => 'the ' + r)
  if (team(role) === 'Pack') {
    return (role === 'Lone Wolf' ? 'Be the last wolf alive when the pack wins. ' : '')
      + 'Wolves must make up at least half the survivors'
      + (threats.length ? ' with ' + threats.join(' and ') + ' eliminated' : '') + '.'
      + (president ? ' The pack also wins if the President dies while a wolf is alive.' : '')
  }
  if (enabled.includes('Sect Leader')) threats.push('the Sect Leader')
  const last = threats.pop()
  return 'Eliminate ' + ['the wolves', ...threats].join(', ') + (last ? ' and ' + last : '') + '.'
    + (president ? ' Keep the President alive.' : '')
}

const phoneNight: Partial<Record<Role, string>> = {
  Werewolf: 'See your packmates privately and vote for one non-wolf to attack. A tied vote normally means no attack.',
  'Alpha Werewolf': 'Your pack vote counts twice. If the hunt ties, your choice wins if it is among the tied targets.',
  'Shadow Wolf': 'Once per game, double every wolf’s vote for the coming day. You still vote for a victim each night.',
  Sorcerer: 'Check a non-wolf for Seer powers. The pack learns the result in the morning. Also vote for a victim.',
  'Wolf Seer': 'Choose a non-wolf. The pack learns their exact role in the morning. Also vote for a victim.',
  'Lone Wolf': 'Vote with the pack. On even nights you can also attack a packmate or pass.',
  'Cursed Human': 'If the pack attacks you unprotected, you become a Werewolf. Check your card in the morning.',
  Detective: 'Pick two other players. In the morning you learn whether they appear to be teammates.',
  'Little Girl': 'Peek at one player or pass. If the pack hunts, you learn whether they are a wolf. If they are, the pack learns your name.',
  President: 'You have no night action. Everyone sees your name before the first night.',
  Seer: 'Choose one other player. Your private morning update tells you whether they appear to be a wolf.',
  'Seer Apprentice': 'When no living Seer remains, choose one other player to check. Read your result in the morning.',
  Witch: 'Save whoever the pack attacks, poison one player, or pass. You have one of each potion. A save is only used if the pack chooses a victim.',
}
const phoneDay: Partial<Record<Role, string>> = {
  'Shadow Wolf': 'All ballots are private. When you use your power, each wolf’s vote counts twice.',
  'Grave Robber': 'Check your current role after a swap and play for your new team.',
  Gunner: 'When you shoot, your name becomes public at dawn. Be ready to explain why.',
  'Handsome Prince': 'If voted out, you survive once and your role becomes public. A second vote can eliminate you.',
  Mayor: 'You may reveal yourself in your morning update. Your name becomes public and your vote counts twice from then on.',
  Vigilante: 'If you chose to reveal, everyone learns that player’s exact role at dawn.',
}

export function roleGuide(role: Role, enabled: readonly Specialty[], playingHost = false) {
  const guide = instructions[role]
  const pack = team(role) === 'Pack'
  const investigator = ['Seer', 'Seer Apprentice', 'Aura Seer', 'Detective'].includes(role)
  const misleading = enabled.includes('Lycan') || enabled.includes('Wolf Shaman')
  const day = (playingHost && phoneDay[role]) || guide.day || (pack ? 'Blend in with the village. Steer the vote away from your pack.' : 'Discuss your suspicions and vote to eliminate a threat to the village.')
  const night = (playingHost && phoneNight[role]) || guide.night
  return {
    night: playingHost ? night.replaceAll('point to', 'choose').replaceAll('Point to', 'Choose').replaceAll('signal to', 'choose to').replaceAll('your eyes closed', 'your role private') : night,
    day: investigator && misleading ? day + ' Be careful. A non-wolf can appear to be a wolf in this game.' : day,
    goal: winCondition(role, enabled),
  }
}
