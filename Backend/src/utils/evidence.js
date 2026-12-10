/**
 * evidence.js — Feature 2: proof-linked tailoring.
 *
 * Every line the AI writes for the tailored resume carries a `sourceQuote`:
 * the words in the candidate's own resume or self-description it was based on.
 * This file checks that quote really exists in the source text (fuzzy, so
 * small punctuation or spacing changes still match).
 */

function normalise(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/[^a-z0-9%+#.\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function words(text) {
  return normalise(text).split(" ").filter(Boolean);
}

function shingles(list, size) {
  const out = new Set();
  if (list.length < size) {
    if (list.length) out.add(list.join(" "));
    return out;
  }
  for (let i = 0; i <= list.length - size; i += 1) out.add(list.slice(i, i + size).join(" "));
  return out;
}

/**
 * How well `quote` is supported by `source`, from 0 to 1.
 * 1 = the quote appears word for word (after normalising).
 */
function supportScore(quote, source) {
  const q = normalise(quote);
  const s = normalise(source);
  if (!q || !s) return 0;
  if (s.includes(q)) return 1;

  const qWords = words(quote);
  const sWords = words(source);
  const size = qWords.length >= 6 ? 3 : 2;
  const qSh = shingles(qWords, size);
  const sSh = shingles(sWords, size);
  if (!qSh.size) return 0;
  let hit = 0;
  for (const sh of qSh) if (sSh.has(sh)) hit += 1;
  return hit / qSh.size;
}

const SUPPORT_THRESHOLD = 0.6;

/** True when the quote is found in the source text. */
function isSupported(quote, source) {
  return supportScore(quote, source) >= SUPPORT_THRESHOLD;
}

/** True when a short term (a skill name) appears in the source. */
function termAppears(term, source) {
  const t = normalise(term);
  if (!t) return false;
  const s = ` ${normalise(source).replace(/\.(\s|$)/g, " ")} `;
  return s.includes(` ${t} `) || (t.length > 4 && s.includes(t));
}

/** Find the sentence in `source` that best matches `quote`, for side-by-side display. */
function bestMatchingLine(quote, source) {
  const lines = String(source || "")
    .split(/\n|(?<=[.!?])\s+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 3);
  let best = "";
  let bestScore = 0;
  for (const line of lines) {
    const score = supportScore(quote, line) || supportScore(line, quote);
    if (score > bestScore) {
      bestScore = score;
      best = line;
    }
  }
  return bestScore >= 0.3 ? best : "";
}

module.exports = { normalise, supportScore, isSupported, termAppears, bestMatchingLine, SUPPORT_THRESHOLD };
