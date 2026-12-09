/**
 * insights.js — Feature 5: cross-application gap radar.
 *
 * Looks across all of a user's reports and finds which missing skills keep
 * coming up, and which single skill would raise the most match scores at once.
 */
const { gainIfLearned, normaliseSkill } = require("./scoring");

const asArray = (v) => (Array.isArray(v) ? v : v ? [v] : []);

/**
 * @param {Array<object>} reports  the user's reports, newest first
 *        (needs createdAt, title, matchScore, skillGaps, requirements)
 * @param {number} [recentWindow=6]
 */
function buildGapRadar(reports, recentWindow = 6) {
  const skills = new Map();
  const recentIds = new Set(reports.slice(0, recentWindow).map((r) => String(r._id)));

  for (const report of reports) {
    const seenHere = new Map(); // key -> {label, severity}

    for (const g of asArray(report.skillGaps)) {
      if (!g || !g.skill) continue;
      const key = normaliseSkill(g.skill);
      if (key) seenHere.set(key, { label: g.skill, severity: g.severity || "medium" });
    }
    for (const r of report.requirements || []) {
      if (r.status === "met" || !r.skill) continue;
      const key = normaliseSkill(r.skill);
      if (!key) continue;
      const prev = seenHere.get(key);
      const severity = r.importance === "must" ? "high" : "medium";
      if (!prev || (prev.severity !== "high" && severity === "high")) seenHere.set(key, { label: r.skill, severity });
    }

    for (const [key, { label, severity }] of seenHere) {
      if (!skills.has(key)) {
        skills.set(key, { key, labels: new Map(), reports: [], high: 0, totalGain: 0, recentCount: 0 });
      }
      const s = skills.get(key);
      s.labels.set(label, (s.labels.get(label) || 0) + 1);
      const gain = gainIfLearned(report.requirements, label);
      s.totalGain += gain;
      if (severity === "high") s.high += 1;
      if (recentIds.has(String(report._id))) s.recentCount += 1;
      s.reports.push({
        id: String(report._id),
        title: report.title || "Untitled role",
        createdAt: report.createdAt,
        gain,
      });
    }
  }

  const items = [...skills.values()].map((s) => {
    const label = [...s.labels.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const dates = s.reports.map((r) => new Date(r.createdAt).getTime()).filter(Boolean);
    return {
      skill: label,
      key: s.key,
      count: s.reports.length,
      recentCount: s.recentCount,
      highCount: s.high,
      totalGain: s.totalGain,
      firstSeen: dates.length ? new Date(Math.min(...dates)) : null,
      lastSeen: dates.length ? new Date(Math.max(...dates)) : null,
      reports: s.reports,
    };
  });

  items.sort((a, b) => b.totalGain - a.totalGain || b.count - a.count || b.highCount - a.highCount);

  const topPick = items.find((i) => i.totalGain > 0) || items[0] || null;

  // Monthly trend for the top 5 recurring skills (last 6 months)
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  const monthOf = (date) => {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  };
  const byCount = [...items].sort((a, b) => b.count - a.count).slice(0, 5);
  const trend = byCount.map((i) => ({
    skill: i.skill,
    counts: months.map((m) => i.reports.filter((r) => monthOf(r.createdAt) === m).length),
  }));

  const scores = reports.filter((r) => typeof r.matchScore === "number");
  return {
    reportCount: reports.length,
    recentWindow: Math.min(recentWindow, reports.length),
    averageScore: scores.length ? Math.round(scores.reduce((n, r) => n + r.matchScore, 0) / scores.length) : null,
    topPick,
    skills: items.slice(0, 15),
    months,
    trend,
  };
}

module.exports = { buildGapRadar };
