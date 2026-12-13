# Security Policy

## Supported versions

Only the latest release, which runs on the live site, gets security fixes.

## Reporting a vulnerability

Please **don't open a public issue** for security problems.

Email **mkanabi@protonmail.com** with:

- a description of the problem and its impact
- steps to reproduce it
- any suggested fix, if you have one

You should get a reply within 7 days. Please give us a reasonable amount of time to fix the problem before you share details publicly.

## Scope notes

- The Firebase web config in `src/firebase.js` is public by design. It identifies the project and is not a secret. Access is controlled by `firestore.rules`.
- The game has no accounts and stores no personal data beyond the display names players type in. Game rooms are temporary.
