/**
 * scoring.js — Feature 3: explainable match score.
 *
 * The AI only labels each job requirement (met / partial / missing, with a
 * quote as evidence). The score itself is computed here, in code, so it is
 * stable between runs and every point can be explained.
 */

const IMPORTANCE_WEIGHT = { must: 3, nice: 1 };
const STATUS_CREDIT = { met: 1, partial: 0.5, missing: 0 };

/**
 * @param {Array<{importance:string,status:string,_id?:any,id?:string}>} requirements
 * @param {Set<string>|string[]} [assumeLearned] requirement ids to count as "met"
 *        (used by the "what if I learn X" view)
 * @returns {number} 0..100
 */
function computeMatchScore(requirements, assumeLearned = []) {
  const learned = assumeLearned instanceof Set ? assumeLearned : new Set(assumeLearned.map(String));
  let total = 0;
  let earned = 0;
  for (const r of requirements || []) {
    const weight = IMPORTANCE_WEIGHT[r.importance] ?? 1;
    const id = String(r._id ?? r.id ?? "");
    const status = learned.has(id) ? "met" : r.status;
    total += weight;
    earned += weight * (STATUS_CREDIT[status] ?? 0);
  }
  if (total === 0) return 0;
  return Math.round((earned / total) * 100);
}

/** Score breakdown used by the UI to explain the number. */
function scoreBreakdown(requirements) {
  const out = { must: { met: 0, partial: 0, missing: 0 }, nice: { met: 0, partial: 0, missing: 0 } };
  for (const r of requirements || []) {
    const bucket = out[r.importance === "must" ? "must" : "nice"];
    if (bucket[r.status] !== undefined) bucket[r.status] += 1;
  }
  return out;
}

/**
 * How many score points a report would gain if `skill` were learned.
 * Used by the gap radar to rank skills across all reports.
 */
function gainIfLearned(requirements, skill) {
  const key = normaliseSkill(skill);
  const ids = (requirements || [])
    .filter((r) => r.status !== "met" && normaliseSkill(r.skill) === key)
    .map((r) => String(r._id ?? r.id ?? ""));
  if (!ids.length) return 0;
  return computeMatchScore(requirements, ids) - computeMatchScore(requirements);
}

/** Lower-case, trim and collapse a skill name so "Docker " and "docker" match. */
function normaliseSkill(skill) {
  return String(skill || "")
    .toLowerCase()
    .replace(/\.js\b/g, "js")
    .replace(/[^a-z0-9+#]+/g, " ")
    .trim();
}

module.exports = {
  computeMatchScore,
  scoreBreakdown,
  gainIfLearned,
  normaliseSkill,
  IMPORTANCE_WEIGHT,
  STATUS_CREDIT,
};
