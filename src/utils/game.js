// src/utils/game.js
// Shared game helpers used by Host, Join, Lobby, Game and Header.
import { doc, runTransaction, deleteDoc, getDoc } from 'firebase/firestore';
import { firestore } from '../firebase';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 20;
export const MAX_NAME_LENGTH = 20;

// No look-alike characters (0/o, 1/l/i) so codes are easy to read aloud and type.
const CODE_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

export const generateGameCode = (length = 5) => {
  let code = '';
  const values = crypto.getRandomValues(new Uint32Array(length));
  for (let i = 0; i < length; i++) {
    code += CODE_ALPHABET[values[i] % CODE_ALPHABET.length];
  }
  return code;
};

export const normalizeGameCode = (code) => (code || '').trim().toLowerCase();

export const normalizeName = (name) => (name || '').trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH);

export const gameRef = (code) => doc(firestore, 'games', code);

// Unbiased Fisher–Yates shuffle; returns a new array.
export const shuffle = (list) => {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

// Parse the host's custom list: words separated by spaces (commas / new lines also accepted).
export const parseCustomWords = (text) =>
  [...new Set((text || '').split(/[\s,،]+/).map((w) => w.trim()).filter(Boolean))];

export const SCORE_CATCH = 1; // each player who voted for the MisCarded, when caught
export const SCORE_ESCAPE = 2; // the MisCarded, when not caught
export const VOTE_SECONDS = 10; // voting time before the round reveals itself

const randInt = (n) => Math.floor(Math.random() * n);

// Errors thrown with a translation key as message.
export class GameError extends Error {}

// Deal a new round: one random player is the MisCarded (gets the odd word, or no word in blank mode).
export const dealRound = (code, { majorityWord, oddWord, blank, category, pairKey }) =>
  runTransaction(firestore, async (tx) => {
    const ref = gameRef(code);
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new GameError('gameEnded');
    const data = snap.data();
    const players = data.players || [];
    if (players.length < MIN_PLAYERS) throw new GameError('needPlayers');

    const oddIndex = randInt(players.length);
    const words = players.map((uid, i) =>
      i === oddIndex ? { uid, word: blank ? null : oddWord, odd: true } : { uid, word: majorityWord },
    );
    // The MisCarded never has to speak first.
    const others = players.filter((_, i) => i !== oddIndex);
    const usedPairs = [...(data.usedPairs || []), ...(pairKey ? [pairKey] : [])].slice(-300);

    tx.update(ref, {
      words,
      round: (data.round || 0) + 1,
      phase: 'clue',
      starter: others[randInt(others.length)],
      category: category || null,
      blank: Boolean(blank),
      votes: {},
      result: null,
      usedPairs,
      event: { type: 'shuffled', at: Date.now() },
    });
  });

export const startVoting = (code) =>
  runTransaction(firestore, async (tx) => {
    const ref = gameRef(code);
    const snap = await tx.get(ref);
    if (!snap.exists() || snap.data().phase !== 'clue') return;
    tx.update(ref, { phase: 'vote', votes: {}, event: { type: 'voting', at: Date.now() } });
  });

// Work out who was caught and update the scoreboard.
const resolveRound = (data, votes) => {
  const players = data.players || [];
  const words = data.words || [];
  const oddEntry = words.find((w) => w.odd);
  const odd = oddEntry && players.includes(oddEntry.uid) ? oddEntry.uid : null;

  const tally = {};
  Object.entries(votes).forEach(([voter, suspect]) => {
    if (players.includes(voter) && players.includes(suspect)) tally[suspect] = (tally[suspect] || 0) + 1;
  });
  const max = Math.max(0, ...Object.values(tally));
  const top = Object.keys(tally).filter((p) => tally[p] === max);
  const caught = Boolean(odd) && max > 0 && top.length === 1 && top[0] === odd;

  const scores = { ...(data.scores || {}) };
  players.forEach((p) => {
    scores[p] = scores[p] || 0;
  });
  const gained = {};
  if (odd) {
    Object.entries(votes).forEach(([voter, suspect]) => {
      if (players.includes(voter) && voter !== odd && suspect === odd) {
        scores[voter] += SCORE_CATCH;
        gained[voter] = SCORE_CATCH;
      }
    });
    if (!caught) {
      scores[odd] += SCORE_ESCAPE;
      gained[odd] = SCORE_ESCAPE;
    }
  }

  return {
    phase: 'reveal',
    votes,
    scores,
    result: {
      odd,
      caught,
      majorityWord: words.find((w) => !w.odd)?.word || '',
      oddWord: oddEntry?.word ?? null,
      tally,
      gained,
    },
    event: { type: 'reveal', at: Date.now() },
  };
};

// Record a vote; once everyone still in the game has voted, reveal automatically.
export const castVote = (code, voter, suspect) =>
  runTransaction(firestore, async (tx) => {
    const ref = gameRef(code);
    const snap = await tx.get(ref);
    if (!snap.exists()) return;
    const data = snap.data();
    if (data.phase !== 'vote' || voter === suspect) return;
    const votes = { ...(data.votes || {}), [voter]: suspect };
    const everyoneVoted = (data.players || []).every((p) => votes[p]);
    tx.update(ref, everyoneVoted ? resolveRound(data, votes) : { votes });
  });

// Host can reveal before everyone has voted.
export const revealRound = (code) =>
  runTransaction(firestore, async (tx) => {
    const ref = gameRef(code);
    const snap = await tx.get(ref);
    if (!snap.exists()) return;
    const data = snap.data();
    if (data.phase !== 'vote' && data.phase !== 'clue') return;
    tx.update(ref, resolveRound(data, data.votes || {}));
  });

export const clearGameStorage = (code) => {
  if (!code || localStorage.getItem('gameCode') === code) localStorage.removeItem('gameCode');
  if (!code || localStorage.getItem('joinedGameCode') === code) localStorage.removeItem('joinedGameCode');
};

// The game this device is currently playing in (hosted or joined), or null.
// Stale codes (game deleted / player no longer listed) are cleared along the way.
// On a network error it returns null rather than blocking the player.
export const getActiveGame = async (userName) => {
  if (!userName) return null;
  for (const key of ['gameCode', 'joinedGameCode']) {
    const code = localStorage.getItem(key);
    if (!code) continue;
    try {
      const snap = await getDoc(gameRef(code));
      const data = snap.exists() ? snap.data() : null;
      if (data && data.status !== 'ended' && (data.players || []).includes(userName)) {
        return { code, data, isHost: data.host === userName };
      }
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Could not check active game:', error);
      return null;
    }
  }
  return null;
};

// Where to send a player to get back into their game.
export const activeGamePath = ({ code, data, isHost }) => {
  if (data.status === 'started') return `/game/${code}`;
  return isHost && localStorage.getItem('gameCode') === code ? '/host' : `/lobby/${code}`;
};

// A player leaves. Hands host over if needed, and ends the game if too few players remain mid-game.
export const leaveGame = async (code, userName) => {
  const ref = gameRef(code);
  await runTransaction(firestore, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) return;
    const data = snap.data();
    const remaining = (data.players || []).filter((p) => p !== userName);
    const tooFew = data.status === 'started' && remaining.length < MIN_PLAYERS;

    if (remaining.length === 0 || tooFew) {
      tx.delete(ref);
      return;
    }

    const update = {
      players: remaining,
      words: (data.words || []).filter((w) => w.uid !== userName),
      event: { type: 'left', player: userName, at: Date.now() },
    };
    if (data.host === userName) {
      update.host = remaining[0];
      update.event = { type: 'newHost', player: userName, newHost: remaining[0], at: Date.now() };
    }
    tx.update(ref, update);
  });
  clearGameStorage(code);
};

export const endGame = async (code) => {
  await deleteDoc(gameRef(code));
  clearGameStorage(code);
};

// Turn a stored game event into a message in the *viewer's* language.
export const describeEvent = (event, t) => {
  if (!event) return '';
  switch (event.type) {
    case 'left':
      return `${event.player} ${t.exitedGame}`;
    case 'newHost':
      return `${event.player} ${t.exitedGame}. ${event.newHost} ${t.newHost}`;
    case 'started':
      return t.gameStarted;
    case 'shuffled':
      return t.newRound;
    case 'voting':
      return `🗳️ ${t.votePrompt}`;
    default:
      return '';
  }
};
