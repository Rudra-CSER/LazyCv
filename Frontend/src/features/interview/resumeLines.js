/** Groups the tailored resume's lines into the sections the UI shows. */
export function resumeSections(tr) {
  if (!tr) return [];
  const out = [];
  if (tr.summary) out.push({ key: "summary", title: "Summary", lines: [tr.summary] });
  for (const g of tr.skills || []) out.push({ key: g.id, title: "Skills", sub: g.category, lines: g.items || [], compact: true });
  for (const p of tr.projects || [])
    out.push({ key: p.id, title: "Project", sub: [p.name, p.tech].filter(Boolean).join(" · "), lines: p.bullets || [], proof: p.origin === "proof", repoUrl: p.repoUrl });
  for (const e of tr.experience || [])
    out.push({ key: e.id, title: "Experience", sub: [e.title, e.company, e.duration].filter(Boolean).join(" · "), lines: e.bullets || [] });
  if ((tr.certifications || []).length) out.push({ key: "certs", title: "Certifications", lines: tr.certifications });
  if ((tr.achievements || []).length) out.push({ key: "ach", title: "Achievements", lines: tr.achievements });
  return out;
}

export function allResumeLines(tr) {
  return resumeSections(tr).flatMap((s) => s.lines.map((line) => ({ section: s.sub ? `${s.title} · ${s.sub}` : s.title, line, compact: s.compact })));
}

/** traced | confirmed | review | removed */
export function lineState(l) {
  if (l.removed) return "removed";
  if (l.verified) return "traced";
  if (l.confirmed) return "confirmed";
  return "review";
}
