import { randomInt } from 'crypto';

const VOWELS = 'aeiou';
const CONSONANTS = 'bcdfghjklmnpqrstvwxyz';

// Phonetic keys of alternating consonants and vowels, as before, but drawn
// from a cryptographic RNG so keys can't be predicted from earlier ones.
export function createKey(length = 10): string {
  const start = randomInt(2);
  let key = '';
  for (let i = 0; i < length; i++) {
    const set = i % 2 == start ? CONSONANTS : VOWELS;
    key += set[randomInt(set.length)];
  }
  return key;
}
