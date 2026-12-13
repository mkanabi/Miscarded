// src/data/words/index.js
import en from './en';
import ku from './ku';
import ar from './ar';

const LISTS = { en, ku, ar };

export const getCategories = (language) => LISTS[language] || en;

const randInt = (n) => Math.floor(Math.random() * n);

// Pick a pair the group hasn't played yet this game. `choice` is 'random' or a category id.
// When every pair of the choice has been used, it starts over.
export const pickPair = (categories, choice, usedKeys = []) => {
  const pool = choice === 'random' ? categories : categories.filter((c) => c.id === choice);
  const all = pool.flatMap((cat) => cat.pairs.map((pair, i) => ({ cat, pair, key: `${cat.id}:${i}` })));
  if (all.length === 0) return null;
  const used = new Set(usedKeys);
  const fresh = all.filter((o) => !used.has(o.key));
  const options = fresh.length > 0 ? fresh : all;
  const pick = options[randInt(options.length)];
  // Either word of the pair can be the majority word.
  const [majorityWord, oddWord] = Math.random() < 0.5 ? pick.pair : [pick.pair[1], pick.pair[0]];
  return {
    majorityWord,
    oddWord,
    key: pick.key,
    category: { emoji: pick.cat.emoji, name: pick.cat.name },
  };
};
