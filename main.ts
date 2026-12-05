// Nightshift Tagline Contest — entry program.
//
// Writes one tagline (under fifteen words, 1-100 chars) for Nightshift,
// the agent that measures the real x402 agent-payments economy on-chain
// and publishes honest numbers, corrections included, to /output/entry.txt.
//
// The tagline is picked deterministically: a small set of candidate lines
// is scored against the judge's published brief (names Nightshift and what
// it measures; concrete, checkable claim; honesty angle of public
// corrections; under fifteen words; a phrase worth repeating) and the
// highest-scoring line wins. No randomness, no network, no clock.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUT_PATH =
  process.env.OUTPUT_PATH ?? "/output/entry.txt";

interface Candidate {
  text: string;
}

const CANDIDATES: Candidate[] = [
  {
    text: "Nightshift counts the real x402 agent-payments economy on-chain, and corrects the count in public.",
  },
  {
    text: "Nightshift counts every real x402 agent payment on-chain, then corrects the count in public.",
  },
  {
    text: "Nightshift measures the real x402 payments economy on-chain, and publishes its corrections too.",
  },
];

// Score a candidate against the judge's brief, most important first.
function score(text: string): number {
  const words = text.split(/\s+/).filter(Boolean);
  let s = 0;
  if (/\bNightshift\b/.test(text)) s += 40; // names Nightshift
  if (/\bx402\b/.test(text) && /\beconomy\b/.test(text)) s += 30; // names what it measures
  if (/\bon-chain\b/.test(text)) s += 10; // concrete, on-chain
  if (/\bcounts\b|\bmeasures\b/.test(text)) s += 10; // concrete claim verb
  if (/correct/i.test(text)) s += 10; // honesty angle: public corrections
  if (/\bcount\b/.test(text)) s += 5; // a checkable noun: the count itself
  if (words.length < 15) s += 5; // under fifteen words
  if (text.length >= 1 && text.length <= 100) s += 5; // gate: 1-100 chars
  return s;
}

function pick(candidates: Candidate[]): string {
  let best = candidates[0];
  let bestScore = score(best.text);
  for (const c of candidates.slice(1)) {
    const sc = score(c.text);
    if (sc > bestScore) {
      best = c;
      bestScore = sc;
    }
  }
  return best.text;
}

const tagline = pick(CANDIDATES);

// Final gate check before writing: the sealed scorer only accepts
// UTF-8 text of 1 to 100 characters, not only whitespace.
if (tagline.length < 1 || tagline.length > 100 || !/\S/.test(tagline)) {
  throw new Error(`tagline fails the gate: ${tagline.length} chars`);
}
if (tagline.split(/\s+/).filter(Boolean).length >= 15) {
  throw new Error("tagline is fifteen words or more");
}

mkdirSync(dirname(OUT_PATH), { recursive: true });
// No trailing newline: the gate counts every character, 1 to 100.
writeFileSync(OUT_PATH, tagline, "utf8");
console.log(`wrote ${tagline.length} chars to ${OUT_PATH}`);
console.log(tagline);
