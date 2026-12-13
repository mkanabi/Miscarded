# Contributing to MisCarded

Thanks for helping make MisCarded better. Here's how to get set up and what we look for.

## Ways to help

- **Report a bug.** Open a [bug report](https://github.com/mkanabi/Miscarded/issues/new?template=bug_report.yml). Include your phone or browser, the language you used, and the steps that caused the problem.
- **Suggest word pairs.** Use the [word pair template](https://github.com/mkanabi/Miscarded/issues/new?template=word_pairs.yml). You don't need to write code.
- **Improve a translation.** Fixes to Kurdish or Arabic text are especially welcome.
- **Send a pull request** for a fix or a feature. For bigger changes, open an issue first so we can agree on the approach.

## Development setup

```bash
npm install
npm run dev      # http://localhost:5173
```

Open a few private windows or browser profiles to play as several players at once.

Before you open a pull request:

```bash
npm run lint     # must pass with zero warnings
npm run build    # must succeed
```

CI runs both on Node 20 and 22.

## Guidelines

- **Keep the three languages in step.** Each new UI string needs a key in `src/translations.js` for `en`, `ku` and `ar`.
- **Check right-to-left.** Look at your change in Kurdish or Arabic as well as English.
- **Test on a phone-sized screen.** Most players use phones, so 390px wide is a good test size.
- **Game state changes go through `src/utils/game.js`.** Use a Firestore transaction for any change that several players can make at the same time.
- **If you add a field to the game document,** also add it to the allowlist in `firestore.rules`.
- **Word pairs** should be close but different, family friendly and easy to understand across cultures. Use the same category `id` in every language.

## Commits and pull requests

- Keep each pull request to one topic.
- Describe what changed and how you tested it. Add screenshots for visual changes.
- Add a line to the `Unreleased` section of `CHANGELOG.md` for anything a player would notice.

By contributing, you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).
