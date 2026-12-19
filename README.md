# Party Games

Choose **Imposter** (3–12 people), **Charades** (4–12 people) or **Reverse Charades** (6–12 people) on the opening screen. All three work on one shared phone. Use **Games** to switch and **How to play** for game-specific instructions. Refreshing always returns to the chooser. The site uses React 18, strict TypeScript, Parcel 2, Framer Motion and plain CSS. All game logic runs in the browser.

## Run locally

Use Node.js 22.14+ and npm. From the project folder run

```sh
npm install
npm start
```

Open the URL Parcel prints, usually [localhost:1234](http://localhost:1234). Use the same phone for the entire game. To test on another device, open the deployed HTTPS site on that device.

## Check and build

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

Node’s built-in test runner loads TypeScript through tsx. The production command writes a complete static site to `dist/`. Serve that directory over HTTP or HTTPS. Parcel uses relative URLs for bundled assets, so a project subdirectory works without a router or rewrite rules. Nunito loads via a Google Fonts link with local system fallbacks.

Commit `package-lock.json`. The npm override for `@lezer/lr` pins a version compatible with Parcel’s JSON source-map reader. A newer transitive version rejected the reader’s JSON dialect during the build.

## Deploy to GitHub Pages

1. Put the project files at the root of a GitHub repository and include the lockfile and `.github/workflows/deploy.yml`. Leave `node_modules/`, `.parcel-cache/` and `dist/` out of Git.
2. In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main`, or run **Deploy Imposter to Pages** manually from **Actions**. The workflow runs `npm ci`, checks the code, tests the game, builds the site and uploads only `dist/`. A separate job deploys the artifact.
4. Open the URL in the deployment summary, typically `https://<owner>.github.io/<repo>/`. See [GitHub’s Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) for repository setup.

## Charades

One person acts silently while the rest of their team guesses out loud.

1. Make two teams of 2–6. Enter names in acting order. The default match gives each team two 60-second turns. Pick as many rounds as the larger team has players to give everyone a chance to act.
2. Have an opponent stand behind the guessers and show the phone to the actor. Tap **Start turn**. The actor uses gestures to convey the prompt.
3. The opponent taps **Correct** for a point, **Pass** to skip once per turn or **Foul** to deduct a point if the actor speaks or mouths words. Use **Undo last** for a mistaken tap.
4. The teams alternate turns. Each team changes actors every round. The highest total wins after equal turns.

Charades has 300 prompts across six packs. It shares five packs with Reverse Charades and adds 50 **Solo stunts** in place of **Team scenes**. The two games save their teams and options separately.

## Reverse Charades

One guesser watches their teammates act out prompts. The game takes its core rules from the [Reverse Charades rulebook](https://www.rulespal.com/reverse-charades/rulebook) and the [publisher’s overview](https://www.eagle-gryphon.com/products/reverse-charades-junior-edition). The prompts, interface and scoring controls are original to this site.

1. Make two teams of 3–6 people. Enter names in guessing order and select at least one of six prompt packs. Choose 1–6 rounds and 30, 60 or 90 seconds per turn. Defaults are three rounds and 60 seconds.
2. Have someone on the opposing team hold the phone behind the guesser with the screen facing the actors. Tap **Start turn** when everyone is ready. Only the guesser talks. Actors can use props.
3. Tap **Correct** to score one point, **Pass** to skip once per turn, or **Foul** to subtract a point for talking or mouthing words. Each action advances the prompt. **Undo last** reverses a mistaken tap, including a pass. Scores can go below zero.
4. Pause to conceal the prompt, resume or end the turn early. Leaving the tab pauses the turn. When time expires the card disappears and a recap shows the score.
5. Both teams get one turn per round. Guessers rotate independently, wrapping around smaller teams. Highest total wins after equal turns. Equal totals are a draw. **Play again** resets the match and shuffles a new deck.

The six packs in [src/data/charades.ts](src/data/charades.ts) include 150 actions, scenes and silly situations plus 150 playable words drawn from Animals, Occupations and Sports. The deck cycles only after every selected prompt has appeared. The match reducer is in [src/state/charades.ts](src/state/charades.ts).

## Imposter

- Edit the names, choose one or more categories, then set the discussion time, loops and imposter count. **Random** selects one category. The pencil sets a custom time of 1–60 whole minutes. Names must be distinct ignoring case and surrounding spaces.
- Auto assigns one imposter for 3–5 people and two for 6–12. Manual selection allows up to `floor((players - 1) / 2)`. Removing players resets an impossible override to Auto.
- Each player taps to flip their own card, then taps **Got it, hide** before passing the phone. Tapping the card again or leaving the tab hides its contents. Only crew members see the word. Imposters see the category and a short hint.
- A random player starts. Follow the roster in order, wrapping around. Everyone gives one spoken clue per loop. Discuss after all loops.
- Choose **On phone** for private voting or **In person** to skip the handoffs. With in-person voting, choose the player voted out or **It’s a tie**, then tap **Confirm result**. Only the group decision is recorded. Phone voting excludes the voter and eliminated players and stores aggregate counts.
- You can switch methods on the first handoff or the in-person result screen before voting starts. This changes only that ballot. The setup preference applies again to follow-up discussions and replays.
- A tie immediately awards the game to the imposters. Otherwise the highest vote count eliminates one player. An eliminated imposter can steal the game with one word guess. The check trims whitespace, ignores case and allows one inserted, deleted or replaced character. Skipping forfeits the guess.
- In a single-imposter game a wrong elimination ends the round. In a game that started with multiple imposters, a wrong elimination allows play to continue if at least two crew remain per active imposter. The eliminated player sits out. This same rule covers manual counts above two.
- After an unsuccessful guess, the crew wins if all imposters are out. If play continues, the remaining players get one minute to discuss and vote again on the same word.
- Each winning team member earns one point, including eliminated teammates. Session totals use trimmed, case-insensitive names. **Play again** keeps the settings and draws a different word and imposter lineup. **Back to setup** keeps the scores for the tab session.

## Music

Tap the music note to open the [Littleroot Town video](https://www.youtube.com/watch?v=im6tbN9SZXs) in YouTube’s embedded player. It stays open across turns and rounds and is set to loop. If playback does not start, tap Play in the player. Use its controls to pause, or tap the note again to stop and close it. The speaker controls game effects separately.

Music is opt-in each time the page loads. It requires internet access and YouTube playback availability. The game only connects to YouTube when you open the player or follow the link. No music file is bundled.

## Architecture and privacy

`src/state/gameReducer.ts` handles phase transitions, votes and scores. Random draws happen before dispatch. Fisher–Yates shuffles the roster, and each selected word has equal weight. The shared screen uses a tap-to-flip card to support touch, mouse and keyboard. Hidden cards contain no role text in the DOM.

Each game saves its last valid setup separately in localStorage. The sound preference is shared. If storage is blocked, play continues in memory. Refreshing ends the game and resets session scores. This is a shared-device party game. Players with browser developer tools can inspect client-side state.

The timer uses a deadline to avoid accumulating drift. Screen wake locks, vibration and Web Audio cues depend on browser support and permissions. Wake lock requires a secure context. The header speaker toggles all sound effects, including the countdown. Web Audio generates the effects locally. Card flips sound identical for both roles, and every confirmed vote makes the same sound. Reduced-motion preferences disable decorative CSS animation and limit animated transitions.

## Imposter word bank

Open **Browse all** to choose individual categories or select a whole group. The count shows the size of the selected pool without revealing answers. Each category has 50 entries.

| Group | Categories |
| --- | --- |
| Everyday life | Everyday Objects, Food & Drinks, Occupations, Pinoy Life, School Life |
| Around the world | Animals, Famous Places & Landmarks, Nature & Plants, Sports, Travel & Transport |
| Entertainment | Anime & Manga, Movies, Music & Artists, TV Shows & Cartoons, Video Games |
| Internet & nostalgia | Internet Culture & Slang, Internet Memes, Social Media & Apps, Trends & Viral Moments, Y2K & 2000s Nostalgia |

### Add a category

In [src/data/words.ts](src/data/words.ts), find the appropriate group in `categoryGroups` and insert an object into its `categories` array. Give it a unique, stable ID, an emoji, a bright accent color and at least 50 entries. Keep categories and answers in alphabetical order within their lists. For example, start with this shape and fill out the list.

```ts
{
  id: 'instruments',
  name: 'Musical Instruments',
  emoji: '🎷',
  color: '#79d9fa',
  words: [
    { word: 'Accordion', hint: 'Expanding folds' },
    { word: 'Banjo', hint: 'Bright plucked sound' },
    // Add at least 48 more entries.
  ],
},
```

Keep each hint to 1–4 words and avoid including the answer. Each answer must be unique across all groups. Run `npm test` to check the data. The picker and the game use the same category lists. The five initial shortcuts are defined in [CategoryPicker.tsx](src/components/CategoryPicker.tsx).
