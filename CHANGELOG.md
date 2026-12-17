# Changelog

All notable changes to MisCarded are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [2.0.0] - 2026-12-17

A major update of everything MisCarded is built on, so it stays fast, secure and easy to work on. The game plays the same as in 1.0.

### Changed

- **React 19 and React Router 7.** The app now runs on the latest React and React Router.
- **Firebase 13** for the live game data.
- **Vite 8** for faster builds, with code split into smaller chunks.
- **ESLint 9** with the new flat config (`eslint.config.js`).
- QR codes use `qrcode.react` 4.
- Node.js 20.19 or newer (or 22.12 or newer) is now required to build the app.
- GitHub Actions updated to `actions/checkout` and `actions/setup-node` v7.

### Fixed

- `npm ci` failed on a fresh install because of mismatched dependency versions.

### Security

- Updated dependencies so no vulnerable versions of `undici`, `@grpc/grpc-js`, `vite`, `esbuild`, `glob` or `semver` are installed.

### Added

- MIT license.

## [1.0.0] - 2026-12-13

The first full release. MisCarded has been rebuilt from the ground up, with a new look, a complete round of play from clue to vote to reveal, and a large set of fixes that make it reliable at a real party.

### Added

- **Voting and reveal.** After the clues, everyone votes within 10 seconds. If time runs out, the reveal happens on its own. The reveal shows **Caught!** or **Escaped!**, both words and how everyone voted.
- **Scores.** +1 for each player who votes for the MisCarded, +2 for the MisCarded when they escape. A scoreboard stays on screen all game.
- **Blank card mode.** The MisCarded can get no word at all and must bluff.
- **New word pairs.** About 190 hand-picked pairs per language in 14 categories. The host can pick a category, let it mix, or type a custom list. Pairs don't repeat within a game.
- **Round flow.** A round number, the category shown on the card, and a random first speaker who is never the MisCarded.
- **Sound effects.** Sounds for dealing, your turn, the vote countdown, the drumroll and the result.
- **Separate music and sound buttons.** Music plays only in the lobby and can be muted. Sound effects are on by default and have their own switch. Both settings are remembered.
- **Easier joining.** A QR code, a copy or share invite link, and codes without look-alike characters. Codes work in lowercase too.
- **Already-in-a-game screen.** If you're still in a game, the home screen offers *Return to game* or *Leave game* instead of letting you host or join a second one.
- A 5-step *How to play* page, a new favicon and link preview tags.

### Changed

- **New design.** Bold card style, a sticky header, a better phone layout, and full right-to-left support for Kurdish and Arabic.
- All screens are fully translated into English, Kurdish (Sorani) and Arabic.
- Word lists now ship with the app, so rounds start instantly and work the same in every language.
- If the host leaves, another player becomes host. If fewer than 3 players remain mid-game, the game ends for everyone.
- Games expire on their own after they are abandoned (when a TTL policy is set up).

### Fixed

- The live site showed the Firebase placeholder page instead of the game.
- Sometimes the first round started with an empty word.
- Two players could join with the same name, and names with dots broke the game.
- Players could join a game that had already started.
- Players stayed stuck in the lobby after the host left.
- A player who went home and then pressed *Host* became host of a second game.
- Music started again after it had been muted.
- The player list was cut off and the page couldn't scroll on small phones.
- On touch screens, a vote option looked selected before you tapped it.
- Names and scores were scrambled in right-to-left languages.
- Pop-up messages covered the word card.

### Security

- Added Firestore security rules that check the shape and size of game data.
- Updated dependencies to patched versions, including `websocket-driver` 0.8.3 (CVE-2026-144303), Firebase 10.14 and React Router 6.30.
- Removed unused server-side tooling and hardened `.gitignore` so private keys can't be committed.

[2.0.0]: https://github.com/mkanabi/Miscarded/releases/tag/v2.0.0
[1.0.0]: https://github.com/mkanabi/Miscarded/releases/tag/v1.0
