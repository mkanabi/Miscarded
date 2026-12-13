<div align="center">

<img src="public/favicon.svg" alt="MisCarded logo" width="88" />

# MisCarded

**A party word game for 3 to 20 friends in one room. Everyone gets the same secret word except one player. Find them.**

[![CI](https://github.com/mkanabi/Miscarded/actions/workflows/node.js.yml/badge.svg)](https://github.com/mkanabi/Miscarded/actions/workflows/node.js.yml)
![Version](https://img.shields.io/badge/version-1.0.0-ffc93c)
![Languages](https://img.shields.io/badge/languages-English%20%C2%B7%20%DA%A9%D9%88%D8%B1%D8%AF%DB%8C%20%C2%B7%20%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-5b3cc4)
![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Firestore-ffca28?logo=firebase&logoColor=black)

[**Play now →**](https://miscarded.web.app) · [How to play](#how-to-play) · [Run it locally](#getting-started) · [Release notes](CHANGELOG.md)

<img src="docs/screenshots/home-desktop.png" alt="MisCarded home screen" width="760" />

</div>

## What is it?

MisCarded is a social deduction game you play on your phones while sitting together. One person hosts, everyone else scans a QR code, and each player gets a secret word on their screen. Everyone has the **same** word except the **MisCarded**, who has a word that is close but different, like *Coffee* and *Tea*.

Players take turns saying one clue about their word, then vote on who they think is the MisCarded. Give a clue that is too obvious and the MisCarded learns your word. Give one that is too vague and your friends suspect *you*.

No accounts and no app install. It runs in the browser.

<p align="center">
  <img src="docs/screenshots/host.png" alt="Host lobby with QR code" width="200" />
  <img src="docs/screenshots/word.png" alt="Secret word card" width="200" />
  <img src="docs/screenshots/vote.png" alt="Voting with countdown" width="200" />
  <img src="docs/screenshots/reveal.png" alt="Reveal and scores" width="200" />
</p>

## Features

- **Instant rooms.** Host a game and friends join by QR code, invite link or a 5-letter code.
- **Three languages.** English, Kurdish (Sorani) and Arabic, with full right-to-left layout.
- **About 190 hand-picked word pairs per language** in 14 categories (food, animals, places, sports, jobs and more), or type your own list.
- **Vote and reveal.** A 10-second vote with an auto-reveal, a "Caught!" or "Escaped!" stamp, both words shown, and a running scoreboard.
- **Blank card mode.** The MisCarded gets no word at all and has to bluff.
- **Fair rounds.** The odd player is random each round, the first speaker is never the MisCarded, and pairs don't repeat within a game.
- **Sound.** Synthesized sound effects (deal, your turn, countdown, drumroll), plus lobby music. Music and effects each have their own mute button.
- **Solid multiplayer.** Firestore transactions for join, vote and leave. If the host leaves, another player takes over. Refreshing keeps your seat. You can't be in two games at once.

## How to play

1. **Host** a game and pick a category, or type your own words.
2. **Friends join** by scanning the QR code or entering the code. You need at least 3 players.
3. **Look at your word** and keep it secret. One player has a different word, and nobody knows who, not even that player.
4. **Give clues.** Starting with the player shown, each person says one word or short phrase about their word.
5. **Vote** within 10 seconds. Catch the MisCarded and everyone who voted for them gets **+1**. If the MisCarded escapes, they get **+2**.

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 18, React Router 6, plain CSS |
| Build | Vite 5 |
| Realtime data | Firebase Cloud Firestore (`onSnapshot` and transactions) |
| Hosting | Firebase Hosting |
| Audio | Web Audio API (synthesized effects) and an MP3 music loop |

## Getting started

You need **Node.js 18 or newer** (see [.nvmrc](.nvmrc)).

```bash
git clone https://github.com/mkanabi/Miscarded.git
cd Miscarded
npm install
npm run dev
```

Open http://localhost:5173. To try multiplayer on one computer, open a second browser profile or a private window. Each window acts as a separate player.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Make a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint (CI fails on any warning) |
| `npm run deploy` | Build and deploy to Firebase Hosting |
| `npm run deploy:rules` | Deploy `firestore.rules` |

### Using your own Firebase project

The app points at the `miscarded` Firebase project in [src/firebase.js](src/firebase.js). Firebase web config is public by design, and access is controlled by [firestore.rules](firestore.rules). To run your own copy:

1. Create a Firebase project and enable **Cloud Firestore**.
2. Replace the config object in `src/firebase.js` and the project id in `.firebaserc`.
3. Deploy the security rules with `npm run deploy:rules`.
4. Optional but recommended: add a Firestore **TTL policy** on the `games` collection, field `expireAt`, so abandoned rooms clean themselves up.
5. Deploy with `npm run deploy` (you'll need `npm i -g firebase-tools` and `firebase login`).

## Project structure

```
src/
├── components/        Screens: Landing, Choose, Host, Join, Lobby, Game, …
├── data/words/        Word pairs per language (en.js, ku.js, ar.js)
├── utils/game.js      Game rules and Firestore transactions (deal, vote, reveal, leave)
├── audioManager.js    Music and sound-effect settings
├── sfx.js             Synthesized sound effects
├── translations.js    UI text for all three languages
└── App.css            All styles
```

## Adding word pairs

Word pairs live in `src/data/words/<lang>.js`. Each category looks like this:

```js
{
  id: 'food',          // same id in every language
  emoji: '🍔',
  name: 'Food & Drink',
  pairs: [['Coffee', 'Tea'], ['Pizza', 'Burger'] /* … */],
}
```

A good pair is **close but different**: the MisCarded shouldn't realize their word is the odd one after the first clue. *Lion / Tiger* works well. *Lion / Spoon* doesn't.

Have a pair idea but don't want to write code? [Suggest it in an issue](https://github.com/mkanabi/Miscarded/issues/new?template=word_pairs.yml).

## Contributing

Bug reports, word pairs, translations and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, and follow the [Code of Conduct](CODE_OF_CONDUCT.md). To report a security problem, see [SECURITY.md](SECURITY.md).

## License

© Mohammed Kanabi. All rights reserved.
