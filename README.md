# Imposter

A party word game for 3–12 people sharing one phone. React 18, strict TypeScript, Parcel 2, Framer Motion and plain CSS. All game logic runs in the browser. There are 510 word and hint pairs in 17 categories.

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

## How a round works

- Edit the names, choose one or more categories, then set the discussion time, loops and imposter count. **Random** selects one category. The pencil sets a custom time of 1–60 whole minutes. Names must be distinct ignoring case and surrounding spaces.
- Auto assigns one imposter for 3–5 people and two for 6–12. Manual selection allows up to `floor((players - 1) / 2)`. Removing players resets an impossible override to Auto.
- Each player taps to flip their own card, then taps **Got it, hide** before passing the phone. Tapping the card again or leaving the tab hides its contents. Only crew members see the word. Imposters see the category and a short hint.
- A random player starts. Follow the roster in order, wrapping around. Everyone gives one spoken clue per loop. Discuss after all loops, then hand the device to each voter in turn. The vote screen excludes the voter and anyone already eliminated. Only aggregate tallies are retained.
- A tie immediately awards the game to the imposters. Otherwise the highest vote count eliminates one player. An eliminated imposter can steal the game with one word guess. The check trims whitespace, ignores case and allows one inserted, deleted or replaced character. Skipping forfeits the guess.
- In a single-imposter game a wrong elimination ends the round. In a game that started with multiple imposters, a wrong elimination allows play to continue if at least two crew remain per active imposter. The eliminated player sits out. This same rule covers manual counts above two.
- After an unsuccessful guess, the crew wins if all imposters are out. If play continues, the remaining players get one minute to discuss and vote again on the same word.
- Each winning team member earns one point, including eliminated teammates. Session totals use trimmed, case-insensitive names. **Play again** keeps the settings and draws a different word and imposter lineup. **Back to setup** keeps the scores for the tab session.

## Music

Tap the music note to open the [Littleroot Town video](https://www.youtube.com/watch?v=im6tbN9SZXs) in YouTube’s embedded player. It stays open across turns and rounds and is set to loop. If playback does not start, tap Play in the player. Use its controls to pause, or tap the note again to stop and close it. The speaker controls game effects separately.

Music is opt-in each time the page loads. It requires internet access and YouTube playback availability. The game only connects to YouTube when you open the player or follow the link. No music file is bundled.

## Architecture and privacy

`src/state/gameReducer.ts` handles phase transitions, votes and scores. Random draws happen before dispatch. Fisher–Yates shuffles the roster, and each selected word has equal weight. The shared screen uses a tap-to-flip card to support touch, mouse and keyboard. Hidden cards contain no role text in the DOM.

Only the last valid setup, including names and sound preference, goes into localStorage. If storage is blocked, play continues in memory. Refreshing ends the game and resets session scores. This is a shared-device party game. Players with browser developer tools can inspect client-side state.

The timer uses a deadline to avoid accumulating drift. Screen wake locks, vibration and Web Audio cues depend on browser support and permissions. Wake lock requires a secure context. The header speaker toggles all sound effects, including the countdown. Web Audio generates the effects locally. Card flips sound identical for both roles, and every confirmed vote makes the same sound. Reduced-motion preferences disable decorative CSS animation and limit animated transitions.

## Add a category

Append an object to the typed `categories` array in [src/data/words.ts](src/data/words.ts). Give it a unique, stable ID, an emoji, a bright accent color and at least 30 distinct entries. For example, start with this shape and fill out the list.

```ts
{
  id: 'travel',
  name: 'Travel',
  emoji: '🧳',
  color: '#79d9fa',
  words: [
    { word: 'Passport', hint: 'Border crossing' },
    { word: 'Suitcase', hint: 'Packed for departure' },
    // Add at least 28 more entries.
  ],
},
```

Keep each hint to 1–4 words and avoid including the answer. Run `npm test` to check the data. New categories automatically appear in the expanded picker. The first five appear on the compact setup screen.
