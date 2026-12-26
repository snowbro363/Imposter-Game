# Party Games

Choose **Imposter** (3–12 people), **Charades** (4–12 people), **Reverse Charades** (6–12 people), **Werewolf** (6–17 people), **Forehead Guess**, **Word Bomb**, **Beat Say**, **Mind Meld**, **On the Scale**, **Most Likely To**, **Character Draft**, **Higher or Lower** or **Rare Answer** on the opening screen. All thirteen work on one shared phone. Use **Games** to switch and **How to play** for game-specific instructions. Each game has its own address (for example `#/imposter`), so refreshing keeps you in the same game. The site uses React 19, strict TypeScript, Vite, Motion and plain CSS. All game logic runs in the browser, and the site installs as an app and works offline.

## Install on Android

[Download Party-Games.apk](https://snowbro363.github.io/Imposter-Game/Party-Games.apk) on an Android 8.0 or newer phone with an up-to-date Android System WebView. If you download the repository ZIP, extract it and open `Party-Games.apk` at the top of the folder. Tap **Install**. If Android asks, allow your browser or file manager to install this APK only if you trust the source. You can revoke that permission afterward.

Open **Party Games** from your launcher. The games and their prompts are included. The optional YouTube music player and Character Draft portraits need internet access. The Android app has its own settings, separate from the browser. Install newer signed APKs over the existing app to keep those settings.

## Run locally

Use Node.js 24 and npm. From the project folder run

```sh
npm install
npm run dev
```

Open the URL Vite prints, usually [localhost:5173](http://localhost:5173). Use the same phone for the entire game. To test on another device, open the deployed HTTPS site on that device.

## Check and build

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

Tests run in Vitest with jsdom and Testing Library (`npm run test:watch` while developing). The production command writes a complete static site to `dist/`, including the web app manifest and a service worker that precaches every asset. Returning visitors open their saved copy first, and the page reloads once when a newer release has downloaded. `npm run preview` serves that build locally. Vite uses relative URLs (`base: './'`), so a project subdirectory works without rewrite rules. The Nunito variable font is bundled from Fontsource, so nothing loads from Google.

Commit `package-lock.json`. To regenerate the PNG app icons after changing `public/ghost.svg`, run `npx pwa-assets-generator`.

## Build the Android installer

The Android project uses Capacitor, JDK 21, Android SDK platform 37.0 and build tools 37.0.0. Set `JAVA_HOME` and `ANDROID_HOME` for your installation. From the repository root in Windows PowerShell, run these after installing dependencies.

```powershell
npm.cmd run android:sync
.\android\gradlew.bat -p android :app:assembleRelease
.\scripts\sign-android.ps1
```

The signing script checks the APK signature before replacing the copy in the repository. Keep a secure private backup of the **entire** ignored `.android-signing` folder. It holds the key and password needed to update existing installs. Never commit it. On a fresh clone, restore that folder before signing. For a new release, increment `versionCode` and update `versionName` in `android/app/build.gradle`, then rebuild and commit the updated APK alongside the source.

The website build copies the signed installer into `dist`. Android builds use a separate `android-dist` folder so they never bundle their own installer or use the website's offline cache.

## Deploy to GitHub Pages

1. Put the project files at the root of a GitHub repository and include the lockfile and `.github/workflows/deploy.yml`. Leave `node_modules/` and `dist/` out of Git.
2. In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main`, or run **Deploy Party Games to Pages** manually from **Actions**. The workflow runs `npm ci`, checks the code, tests the game, builds the site and uploads only `dist/`. A separate job deploys the artifact.
4. Open the URL in the deployment summary, typically `https://<owner>.github.io/<repo>/`. See [GitHub’s Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) for repository setup.

## Werewolf

The moderator-led game builds on [Stellar Factory’s Werewolf rules](https://playwerewolf.co/pages/rules). The 50-card catalog draws on a [historical Classic listing](https://www.gamersunite.com/werewolf), [Classic release notes](https://apps.apple.com/us/app/wolvesville-classic/id1322989325) and the [developer’s announcement of new roles](https://blog.wolvesville.com/2025/07/02/update-victorian/). This edition uses its own descriptions and house rules for a group sharing one phone.

### Host plays

Choose **Host plays** and enter the host’s name once. The host takes the first seat and gets the same chance at any role as the other players. Include the host in the total of 6–17 players. The phone handles night actions, updates and voting, even if the host is eliminated. The setup is saved locally. Private choices and roles stay in memory until the match ends or the page reloads.

1. Everyone reads their card privately. At night, pass the phone in seating order. Everyone alive takes a turn, including players without powers. Keep the phone facing you and tap **Hide and pass** before handing it over. If the deck allows a role swap or theft that night, a separate pass handles role changes first.
2. Wolves vote individually. The highest total wins. The Alpha counts twice and breaks ties in favor of their own pick when tied. Other ties cancel the attack. The Witch can commit to saving the pack’s victim without knowing their name. The Little Girl can check one player during a hunt. If she finds a wolf, the pack learns her name.
3. The game resolves actions in the usual role order. After the public dawn report, pass to every survivor for private updates. Investigators receive their results here, and the Mayor may opt to reveal. Pack investigations guide the next hunt.
4. Discuss aloud. Each eligible player privately votes for one person or abstains. The phone counts any Mayor or Shadow bonuses. A player must receive more than half of all eligible voting power to be eliminated. Otherwise the day ends without a vote elimination.

### Dedicated moderator

1. Choose one moderator and 6–16 players. The moderator gives cues, records choices and never votes. Auto assigns two wolves for 6–9 players, three for 10–13 and four for 14–17. Manual packs must have fewer than half the players. Reducing the roster caps the manual count at the new limit.
2. Classic includes the Doctor and Seer. Advanced adds a Wolf Seer, Mayor and Fool, then the Wolf Shaman and Detective at eight players and Bodyguard at ten. Both presets reset the pack to Auto. Open **Browse all 50 roles** to search, filter by team and toggle cards. Wolf specialists occupy pack slots. Standard Werewolves and Villagers fill the remaining spaces. Masons require two seats and the Sect Hunter needs a Sect Leader. Searching for Doppelganger, Harlot or Amulet of Protection Holder also finds the corresponding cards.
3. Pass the phone privately for each player to read and hide their role, then return it to the moderator. Names and setup choices are saved. Refreshing clears the deal and ends the match.
4. Wake the pack together. The Wolf Seer learns a non-wolf’s exact role. The Wolf Shaman marks a non-wolf to appear as a wolf to village investigators for one night. The pack picks one living non-wolf to attack.
5. The Doctor protects one person, including themselves. If the target was protected, the attack ends there. Otherwise, the Bodyguard absorbs an attack on themselves or their chosen player. The first hit wounds the guard and the second eliminates them.
6. The Seer checks another player. Signal thumbs up for a wolf. The Detective compares two others. Signal thumbs up for the same team. Use thumbs down otherwise. The Fool is a separate team. Resolve attacks after all checks. Read every enabled cue even if the role is out.
7. Announce a save or name the victim. Eliminated players stay silent. Living players debate, nominate a suspect and vote by show of hands. If the Mayor declares publicly, the moderator confirms before nomination. Enter the actual number of hands and indicate if the Mayor raised theirs. A revealed living Mayor has two votes. More than half of available votes are needed. Otherwise keep debating or end the day without an elimination.
8. The Fool wins alone if voted out. A living Headhunter wins if the village votes out their assigned target. Otherwise, the village must eliminate the wolves, rival killers and Sect Leader while keeping the President alive. The pack normally wins at parity when no rival killer remains. Reveal all roles at game over.

### Running custom games

- Seat everyone in roster order for the Mad Scientist. Follow the cues on the phone, including the pauses for missing or blocked actors. Give private updates discreetly before showing the public result. The moderator handles physical actions, including the Little Girl’s peek, the Drunk’s gestures and the Alpha’s double weight and tie break during a hunt.
- Role swaps happen before the hunt. The app tracks armor, potions, marks, infections, revivals and linked deaths. A player targeted tonight can still act. The Doctor and Witch can stop a hunt before a trap or Bodyguard takes the hit. The Tough Guy can survive to the end of the day.
- On a Shadow Wolf day, have everyone close their eyes and select the people raising their hands. The app counts the weighted ballots privately. A Pacifist can cancel the vote. Players silenced by Grandma and a revealed Idiot cannot vote.
- The linked pair wins with Cupid if no one else survives apart from Cupid. A Sect Leader wins with their recruits when they are the only team left. A Serial Killer or Arsonist wins in the final two without the other killer. If the President falls, the surviving pack takes priority, followed by a lone rival killer or the sect. A Lone Wolf takes a pack victory alone if no other wolf survives.

See [the card catalog](src/games/werewolf/wolfRoles.ts), [turns and voting](src/games/werewolf/logic.ts) and [power resolution](src/games/werewolf/wolfPowers.ts) for the detailed rules.

## Charades

One person acts silently while the rest of their team guesses out loud.

1. Make two teams of 2–6. Enter names in acting order. The default match gives each team two 60-second turns. Pick as many rounds as the larger team has players to give everyone a chance to act.
2. Have an opponent stand behind the guessers and show the phone to the actor. Tap **Start turn**. The actor uses gestures to convey the prompt.
3. The opponent taps **Correct** for a point, **Pass** to skip once per turn or **Foul** to deduct a point if the actor speaks or mouths words. Use **Undo last** for a mistaken tap.
4. The teams alternate turns. Each team changes actors every round. The highest total wins after equal turns.

Charades has 400 prompts across eight packs of 50. It shares seven packs with Reverse Charades and has **Solo stunts** in place of **Team scenes**. A new setup starts with **Embarrassing moments**, **Solo stunts** and **Silly situations**. **Family-safe**, Animals, Occupations and Sports are one tap away, and **After Dark** joins in when the 18+ switch is on. The two games save their teams and options separately.

## Reverse Charades

One guesser watches their teammates act out prompts. The game takes its core rules from the [Reverse Charades rulebook](https://www.rulespal.com/reverse-charades/rulebook) and the [publisher’s overview](https://www.eagle-gryphon.com/products/reverse-charades-junior-edition). The prompts, interface and scoring controls are original to this site.

1. Make two teams of 3–6 people. Enter names in guessing order and select at least one prompt pack. Choose 1–6 rounds and 30, 60 or 90 seconds per turn. Defaults are three rounds and 60 seconds.
2. Have someone on the opposing team hold the phone behind the guesser with the screen facing the actors. Tap **Start turn** when everyone is ready. Only the guesser talks. Actors can use props.
3. Tap **Correct** to score one point, **Pass** to skip once per turn, or **Foul** to subtract a point for talking or mouthing words. Each action advances the prompt. **Undo last** reverses a mistaken tap, including a pass. Scores can go below zero.
4. Pause to conceal the prompt, resume or end the turn early. Leaving the tab pauses the turn. When time expires the card disappears and a recap shows the score.
5. Both teams get one turn per round. Guessers rotate independently, wrapping around smaller teams. Highest total wins after equal turns. Equal totals are a draw. **Play again** resets the match and shuffles a new deck.

The eight packs in [src/content/prompts/charades.ts](src/content/prompts/charades.ts) include 150 embarrassing moments, team scenes and silly situations, 150 plain words for Animals, Occupations and Sports, 50 family-safe prompts and 50 prompts for adults. Charades keeps its own copies of these words, so Imposter word-bank edits never change the Charades decks. The deck cycles only after every selected prompt has appeared. Both Charades games run on the shared two-team turn engine in [src/shared/engines/teamTurns.ts](src/shared/engines/teamTurns.ts).

## Imposter

- Edit the names, choose one or more categories, then set the discussion time, loops, imposter count, voting method, tie rule, difficulty and hint level. **Random** selects one category. The pencil sets a custom time of 1–60 whole minutes. Names must be distinct ignoring case and surrounding spaces.
- Auto assigns one imposter for 3–6 people and two for 7–12. Manual selection allows up to `floor((players - 1) / 2)`. Players who were imposter in recent rounds are less likely to be picked again, and the same lineup is never dealt twice in a row.
- **No repeat words:** each category remembers which words were played, across visits. A word comes back only after every word in the selected categories (and difficulty) has been played. **Reset word history** starts over sooner.
- **Difficulty** filters by word level: Easy (well known), Mixed (all) or Hard (less common). **Imposter hint** gives imposters no hint, a vague hint or a clearer one.
- Each player taps to flip their own card, then taps **Got it, hide** before passing the phone. Tapping the card again or leaving the tab hides its contents. Hidden cards contain no secret text in the page.
- A random crew member gives the first clue, never an imposter. Follow the roster in order, wrapping around. Everyone gives one spoken clue per loop. Discuss after all loops.
- Choose **On phone** for private voting or **In person** to enter the group's decision once. You can switch methods before a ballot starts.
- **Ties:** with **Revote** (default) the tied players face one revote, and a second tie gives imposters the win. With **Imposters win**, any tie does.
- An eliminated imposter can steal the game with one word guess. The check ignores case, accents, punctuation and a leading "the/a/an", accepts listed alternative spellings, and forgives one typo for 5–8 letters and two for 9+. Short words must be exact.
- In a single-imposter game a wrong elimination ends the round. With multiple imposters, play continues if at least two crew remain per active imposter, and the remaining players get one minute to discuss and vote again.
- Each winning team member earns one point. Session scores survive a refresh but reset when the tab closes.

## Forehead Guess

A forehead guessing game. The guesser holds the phone on their forehead in landscape while the group shouts clues. Tilt the phone down for **Correct** and up to **Pass**. The large tap zones on screen do the same on phones without motion sensors, or when motion access is declined. iPhones ask for motion permission when a turn starts.

Play as two teams or free-for-all. Turns last 60 or 90 seconds after a 3-2-1 lead-in, and the recap lists every correct and passed card. Decks mix easy Imposter categories with packs made for acting out and, if you pick it, Filipino celebrities. **Family-safe Actions** swaps in clean cards to act out. Cards don't repeat across games until a pack runs out.

## Word Bomb

A hot-potato word game. A prompt appears ("Something you'd hide from your mom"). Say a valid answer out loud, tap **Pass** and hand the phone on before the hidden fuse runs out. The fuse lasts 15–45 seconds, ticking faster as it burns. Whoever holds the phone at the boom gets a strike; **Wrong holder?** moves it. Players with all their strikes are out, and the last one standing wins.

**Quick Three** mode: each player gets a prompt like "Name 3 places to hide a body" and five seconds. The group taps **Got it** or **Missed**. First to the target score wins, or play a set number of rounds.

Both modes have a **Family-safe** pack, off until you pick it.

## Beat Say

Say each picture on the beat. Eight emoji pictures appear, an original synthesized drum loop counts in four beats, then a highlight steps across the pictures one beat at a time. Say each picture's name exactly when it lights up, watching for sound-alikes like Cat, Hat and Bat. The group judges **Nailed it** (move up a level) or **Slipped** (your run ends). Six levels run from 90 to 140 BPM, and the highest level wins. Play with 1–12 people, or solo to practice.

## Mind Meld

Two players count down and say a word at the same moment. If the words differ, both think of one word that links them and go again, until they say the same word. Fewer tries score more (1 try is 5 points, down to 1 point for 6–10 tries), and a pair gives up after 10. Pairs rotate so everyone partners up. Typing the words is optional and shows the whole chain in the recap. Play with 2–12 people.

## On the Scale

Each card is a scale with two ends, like Petty crime ↔ Life sentence. The clue-giver privately sees where a hidden target sits on the dial and says one clue. Their team drags the needle to the spot, and the other team can call left or right for a bonus point. A bullseye scores 4, then 3, then 2. Play as two teams racing to a score or a set number of rounds, or co-op over 7 cards.

## Most Likely To

A card reads "Who's most likely to… laugh at a funeral and blame it on grief?". In **Point** mode everyone points at once after a countdown and you tap who got the most fingers. In **Phone vote** mode everyone votes in private and the results appear as a bar chart. After 10, 15 or 20 prompts (or whenever an endless game ends), each player gets a title from the prompt they won most. Play with 3–12 people.

The Friends, Bad Decisions and Work & Org packs swear and joke about crime, death and bad exes. For kids and grandparents, pick only **Family-safe**. Sexual prompts stay in **After Dark**, behind the 18+ switch.

## Character Draft

Characters roll past until you tap **Stop**. Play with 1–8 people in one of four modes:

- **Build a Hero:** lock each character into Strength, Speed, Intellect, Durability, Powers or Fighting. You only get their rating for that slot, and the best total wins.
- **Team Draft** (2+): fill Captain, Tank, Powerhouse, Speedster and Fighter in snake order. Nobody can draft a character twice. Each extra member of a lineup's most common team adds 5 points.
- **Who's Better** (3+): two players get characters of similar power and a question to argue over. The group votes.
- **Blind Ranking:** rank five characters one at a time without seeing who is next. Each pair in the right order is worth 10 points.

Build and Team can keep each roll or pick one of three, allow 0–2 re-rolls, and let the ratings or your friends decide the winner. Results also show the best score the same characters could have made.

**How the roll works:** the result is drawn from the device's cryptographic random source when you tap Stop, so timing cannot steer it. **Balanced** luck deals every player the same mix of strong and weak characters in a shuffled order. **Random** gives everyone available an equal base chance. Both favor characters you have not seen in recent matches.

**Characters:** [src/content/universes/marvel.ts](src/content/universes/marvel.ts) holds 137 Marvel characters and [anime.ts](src/content/universes/anime.ts) holds 198 anime characters, one per line. Pick the universe in setup. The ratings are this game's own opinions. To add another universe, write a file like these and add it to [src/content/universes/index.ts](src/content/universes/index.ts).

**Portraits** load from the public [Superhero API data set](https://github.com/akabab/superhero-api) through the jsDelivr CDN, or from [AniList](https://anilist.co) for anime, and are not stored in this repository. The website saves the ones a device has loaded for offline play, and a drawn card stands in for any that are missing. Marvel characters and artwork belong to Marvel. Anime characters and artwork belong to their creators and publishers. This is an unofficial fan game.

## Higher or Lower

Two things, one number showing. Guess if the hidden one is higher or lower. Play with 1–12 people:

- **Hot Streak:** keep going until you miss (up to 20). The longest streak wins.
- **Last One Standing** (2+): one guess each, and a miss costs a life.
- **Betting:** start with 100 points and stake 10, 25, 50 or everything on each guess.

There are ten decks, plus an 18+ one. Two use the Marvel and anime ratings from Character Draft. The rest hold rounded real figures in [src/content/prompts/higher-lower.ts](src/content/prompts/higher-lower.ts), checked in December 2026 against the source named on each deck (WHO, World Bank, Wikidata, Wikipedia, USDA). Update them there when they change. A coin flip decides whether each answer is higher or lower, numbers get closer as the game goes on, and values too close to call are never paired.

## Rare Answer

Everyone answers the same question, like "A fruit" or "A famous killer". Play with 2–10 people.

- **Secret:** pass the phone and type in private. A rare answer scores 3, an obvious one 1, and matching someone else scores nothing.
- **Out Loud** (3+): everyone shouts at once, then tap whoever was unique for a point.

The last round counts double. The phone matches answers across plurals, spacing and small typos, and the group can overrule it: tap an answer to rule it out, merge or split it. The questions and their obvious answers are in [src/content/prompts/rare-answer.ts](src/content/prompts/rare-answer.ts).

## Music

Tap the music note to open the [Littleroot Town video](https://www.youtube.com/watch?v=im6tbN9SZXs) in YouTube’s embedded player. It stays open across turns and rounds and is set to loop. If playback does not start, tap Play in the player. Use its controls to pause, or tap the note again to stop and close it. The speaker controls game effects separately.

Music is opt-in each time the page loads. It requires internet access and YouTube playback availability. The site only connects to YouTube when you open the player or follow the link. No music file is bundled.

## Project structure

```
src/
  main.tsx            entry: fonts, global styles, service worker
  app/                shell: header, dialogs, music, hash routing, game chooser
    registry.ts       the one list of games shown on the chooser
  shared/             code any game can use
    ui/               Button, Icon, Modal, Timer, Ghost art, PassScreen (tap-to-reveal card), setup-screen parts
    hooks/            useTimer, useWakeLock, usePersisted
    audio/            sound cues and a look-ahead beat scheduler with synth drums
    lib/              seeded RNG, shuffle, no-repeat "bag" draws with saved history, text matching
    engines/          two-team timed-turn reducer
    prefs.tsx         shared sound and 18+ preferences
  games/<id>/         one folder per game: index (GameDefinition), logic, components, rules, CSS
  content/            word banks and prompt decks, typed by content/schema.ts, and draft rosters in universes/
tests/                mirrors src/
```

### Add a game

Create `src/games/<id>/index.ts(x)` exporting a `GameDefinition` (see [src/app/types.ts](src/app/types.ts)): its name, player range, chooser art, and a `load` function that dynamically imports the rest. The loaded module provides the rules and a `useGame` hook that returns the current screen plus a few flags the shell needs. Loading on demand keeps the first download small; the service worker still precaches every game for offline play. Add it to [src/app/registry.ts](src/app/registry.ts). Keep randomness outside reducers (draw decks before dispatching), use `PassScreen` for anything secret, and filter content through the shared 18+ preference.

## Architecture and privacy

`src/games/imposter/logic/reducer.ts` handles phase transitions, votes and scores. Random draws happen before dispatch. Fisher–Yates shuffles the roster, and each selected word has equal weight. The shared screen uses a tap-to-flip card to support touch, mouse and keyboard. Hidden cards contain no role text in the DOM.

Each game saves its last valid setup separately in localStorage. The sound and 18+ preferences are shared by every game. Imposter session scores live in sessionStorage, so they survive a refresh but reset when the tab closes. If storage is blocked, play continues in memory. Refreshing ends a match in progress and returns to that game's setup. This is a shared-device party game. Players with browser developer tools can inspect client-side state.

The timer uses a deadline to avoid accumulating drift. Screen wake locks, vibration and Web Audio cues depend on browser support and permissions. Wake lock requires a secure context. The header speaker toggles all sound effects, including the countdown. Web Audio generates the effects locally. Card flips sound identical for both roles, and every confirmed vote makes the same sound. Reduced-motion preferences disable decorative CSS animation and limit animated transitions.

## Imposter word bank

Open **Browse all** to choose individual categories or select a whole group. The count shows the size of the selected pool without revealing answers. The bank has 37 categories and 2,054 answers; every category has at least 50. The After Dark group appears only after someone turns on **18+ categories** and confirms everyone playing is an adult. Turning it off removes those categories from the selection.

| Group | Categories |
| --- | --- |
| Everyday life | Brands & Logos, Everyday Objects, Fashion & Beauty, Fast Food & Snacks, Food & Drinks, Friend Drama, Holidays & Celebrations, Occupations, School Life |
| Around the world | Animals, Countries, Famous Places & Landmarks, Nature & Plants, Science & Space, Sports, Travel & Transport |
| Entertainment | Anime & Manga, Board & Card Games, Crime & Dark Humor, Fantasy & Mythology, K-pop & K-drama, Movies, Music & Artists, Superheroes & Villains, TV Shows & Cartoons, Video Games |
| Internet & nostalgia | Internet Culture & Slang, Internet Memes, Social Media & Apps, Trends & Viral Moments, Y2K & 2000s Nostalgia |
| Philippines | Filipino Artists, Philippine Places |
| After Dark (18+) | Awkward Adult Moments, Dating & Romance, In the Bedroom, Nightlife & Drinking |

### Add a category

Create `src/content/words/<id>.ts` exporting a `Category` (see [src/content/schema.ts](src/content/schema.ts)), then import it in [src/content/words/index.ts](src/content/words/index.ts) and add it to a group in `categoryGroups`. Give it a unique, stable ID, an emoji, a bright accent color, an `audience` (`'all'`, or `'adult'` for 18+ content) and at least 50 entries, each with a `level` from 1 (easy) to 3 (hard). Keep categories and answers in alphabetical order within their lists. For example, start with this shape and fill out the list.

```ts
import type { Category } from '../schema'

export const instruments: Category = {
  id: 'instruments', name: 'Musical Instruments', emoji: '🎷', color: '#79d9fa', audience: 'all',
  words: [
    { word: 'Accordion', hint: 'Expanding folds', clue: 'Squeezebox keys', level: 2 },
    { word: 'Banjo', hint: 'Bright plucked sound', clue: 'Bluegrass strings', level: 2 },
    // Add at least 48 more entries.
  ],
},
```

All content is in plain English; a test rejects Tagalog. Keep each `hint` (vague) and `clue` (clearer) to 1–4 words, never containing any word of the answer. Add `aliases` for other accepted spellings. Each answer must be unique across all groups. Run `npm test` to check the data. The picker and the game use the same category lists. The five initial shortcuts are defined in [CategoryPicker.tsx](src/games/imposter/components/CategoryPicker.tsx).
