/**
 * skim.js — Feature 6: turns the rendered page layout into a verdict.
 * Pure functions, no AI: what a recruiter sees in the first few seconds.
 */

/**
 * @param {object} layout     output of pdf.service renderSkim()
 * @param {Array<{keyword:string, importance:"must"|"nice"}>} terms
 */
function analyseSkim(layout, terms) {
  const fold = Math.round(layout.height / 3);
  const importanceOf = new Map(terms.map((t) => [t.keyword.toLowerCase(), t.importance]));

  const keywords = layout.keywordHits.map((k) => {
    const firstY = k.boxes.length ? Math.min(...k.boxes.map((b) => b.y)) : null;
    return {
      keyword: k.keyword,
      importance: importanceOf.get(k.keyword.toLowerCase()) || "nice",
      found: k.boxes.length > 0,
      firstY,
      inTopThird: firstY !== null && firstY < fold,
      boxes: k.boxes,
    };
  });

  const achievements = layout.achievements.map((a) => ({ ...a, inTopThird: a.box.y < fold }));

  const must = keywords.filter((k) => k.importance === "must");
  const mustTop = must.filter((k) => k.inTopThird).length;
  const achievementsTop = achievements.filter((a) => a.inTopThird).length;

  // Score: 70% must-have keywords seen in the top third, 30% a number up there too
  const keywordPart = must.length ? mustTop / must.length : keywords.filter((k) => k.inTopThird).length / Math.max(keywords.length, 1);
  const score = Math.round(keywordPart * 70 + (achievementsTop > 0 ? 30 : 0));

  const suggestions = [];
  for (const k of must) {
    if (!k.found) {
      suggestions.push(`"${k.keyword}" is a must-have but isn't on your resume. If you have it, add it to your summary or skills.`);
    } else if (!k.inTopThird) {
      const pct = Math.round((k.firstY / layout.height) * 100);
      suggestions.push(`"${k.keyword}" first shows up ${pct}% of the way down. Mention it in your summary or first bullet.`);
    }
  }
  if (!achievementsTop) {
    suggestions.push("None of your numbers are in the top third. Lead with your strongest measurable result.");
  }

  // Which section holds the most keyword hits, and is it near the top?
  const sections = [...(layout.sections || [])].sort((a, b) => a.y - b.y);
  if (sections.length > 2) {
    const hitsPer = sections.map((s, i) => {
      const end = sections[i + 1] ? sections[i + 1].y : layout.height;
      const hits = keywords.reduce((n, k) => n + k.boxes.filter((b) => b.y >= s.y && b.y < end).length, 0);
      return { ...s, hits };
    });
    const best = hitsPer.reduce((a, b) => (b.hits > a.hits ? b : a));
    const bestIdx = hitsPer.indexOf(best);
    if (best.hits > 0 && bestIdx > 1) {
      suggestions.push(`"${best.title}" matches this job best (${best.hits} keyword hits) but sits below "${hitsPer[1].title}". Consider moving it up.`);
    }
  }

  return {
    image: layout.image,
    width: layout.width,
    height: layout.height,
    fold,
    score,
    keywords,
    achievements,
    suggestions: suggestions.slice(0, 6),
  };
}

module.exports = { analyseSkim };
