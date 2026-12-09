/**
 * resume.service.js — Feature 2: proof-linked tailoring.
 *
 * The AI rewrites the resume for one job, and every line it writes points to
 * the words in the candidate's own resume it came from (`sourceQuote`).
 * `verifyTailoredResume()` checks each quote against the real text. Lines that
 * can't be traced are marked unverified and stay out of the PDF until the user
 * confirms them.
 *
 * The result is saved on the report, so downloads are stable and free.
 */
const crypto = require("crypto");
const { z } = require("zod");
const { generateStructured } = require("./llm.service");
const { isSupported, termAppears, bestMatchingLine, normalise } = require("../utils/evidence");

const line = z.object({
  text: z.string().describe("The resume line as it should appear"),
  sourceQuote: z
    .string()
    .describe("The exact words from the candidate's resume or self-description this line is based on. Copy, don't paraphrase"),
});

const tailoredResumeSchema = z.object({
  name: z.string().describe("Candidate full name, or empty string"),
  email: z.string().describe("Email address, or empty string"),
  phone: z.string().describe("Phone number, or empty string"),
  github: z.string().describe("github.com/username, or empty string"),
  linkedin: z.string().describe("linkedin.com/in/username, or empty string"),
  summary: line.describe("2-3 sentence summary aimed at this job"),
  skills: z
    .array(
      z.object({
        category: z.string().describe("e.g. 'Languages', 'Frameworks', 'Tools'"),
        items: z.array(
          z.object({
            name: z.string(),
            sourceQuote: z.string().describe("Where this skill appears in the candidate's material"),
          })
        ),
      })
    )
    .describe("Only skills the candidate has, most relevant to the job first"),
  projects: z.array(
    z.object({
      name: z.string(),
      tech: z.string().describe("Tech stack, comma-separated"),
      bullets: z.array(line).describe("2-3 bullets emphasising what matters for this job"),
    })
  ),
  experience: z.array(
    z.object({
      title: z.string(),
      company: z.string(),
      duration: z.string().describe("'Mon YYYY – Mon YYYY' or 'Mon YYYY – Present'"),
      bullets: z.array(line).describe("2-4 impact-driven bullets"),
    })
  ),
  education: z.array(
    z.object({
      institution: z.string(),
      degree: z.string(),
      duration: z.string(),
    })
  ),
  certifications: z.array(line),
  achievements: z.array(line),
});

const newId = () => crypto.randomBytes(5).toString("hex");

async function generateTailoredResume(resumeText, jobDescription, selfDescription, reportTitle) {
  const prompt = `Rewrite this candidate's resume for one job. Every line must be traceable to their own material.

Target job title: ${reportTitle || "Not specified"}

<job_description>
${jobDescription}
</job_description>

<candidate_resume>
${resumeText || "Not provided"}
</candidate_resume>

<candidate_self_description>
${selfDescription || "Not provided"}
</candidate_self_description>

Rules:
1. Use only facts from the candidate's material. Never add a skill, tool, number, employer or result they didn't mention.
2. For every line, put the exact source words in "sourceQuote". If you can't point to source words, leave the line out.
3. Reword and reorder for this job: lead with the most relevant work, use the job's terms where they truthfully apply.
4. Keep numbers exactly as the source has them.
5. Bullets are concise and start with a strong verb.`;

  return generateStructured({ schema: tailoredResumeSchema, prompt, effort: "medium" });
}

/** Numbers in `text` that don't appear anywhere in `source`. */
function unsupportedNumbers(text, source) {
  const nums = String(text || "").match(/\d+(?:[.,]\d+)?%?/g) || [];
  const src = normalise(source);
  return nums.filter((n) => !src.includes(n.toLowerCase().replace(",", ".")) && !src.includes(n.toLowerCase()));
}

function checkLine(raw, source, origin = "resume") {
  const text = String(raw.text || "").trim();
  const sourceQuote = String(raw.sourceQuote || "").trim();
  const quoteFound = Boolean(sourceQuote) && isSupported(sourceQuote, source);
  const badNumbers = unsupportedNumbers(text, source);
  return {
    id: newId(),
    text,
    sourceQuote,
    sourceLine: quoteFound ? bestMatchingLine(sourceQuote, source) || sourceQuote : "",
    verified: quoteFound && badNumbers.length === 0,
    issue: !sourceQuote
      ? "No source given"
      : !quoteFound
        ? "Not found in your resume"
        : badNumbers.length
          ? `Number not in your resume: ${badNumbers.join(", ")}`
          : "",
    confirmed: false,
    origin,
    defensibility: null,
  };
}

/**
 * Turn the AI output into the stored, verified structure.
 * @param {object} raw     output of generateTailoredResume
 * @param {string} source  resumeText + selfDescription
 */
function verifyTailoredResume(raw, source) {
  const lines = (arr) => (arr || []).map((l) => checkLine(l, source)).filter((l) => l.text);

  return {
    name: raw.name || "",
    contact: {
      email: raw.email || "",
      phone: raw.phone || "",
      github: raw.github || "",
      linkedin: raw.linkedin || "",
    },
    summary: raw.summary ? checkLine(raw.summary, source) : null,
    skills: (raw.skills || []).map((group) => ({
      id: newId(),
      category: group.category,
      items: (group.items || []).map((item) => {
        const found = termAppears(item.name, source) || (item.sourceQuote && isSupported(item.sourceQuote, source));
        return {
          id: newId(),
          text: item.name,
          sourceQuote: item.sourceQuote || "",
          sourceLine: found ? bestMatchingLine(item.sourceQuote || item.name, source) : "",
          verified: Boolean(found),
          issue: found ? "" : "Not found in your resume",
          confirmed: false,
          origin: "resume",
        };
      }),
    })),
    projects: (raw.projects || []).map((p) => ({
      id: newId(),
      name: p.name,
      tech: p.tech,
      origin: "resume",
      bullets: lines(p.bullets),
    })),
    experience: (raw.experience || []).map((e) => ({
      id: newId(),
      title: e.title,
      company: e.company,
      duration: e.duration,
      bullets: lines(e.bullets),
    })),
    education: (raw.education || []).map((e) => ({ id: newId(), ...e })),
    certifications: lines(raw.certifications),
    achievements: lines(raw.achievements),
  };
}

/** Every line object in the tailored resume, with where it lives. */
function allLines(tr) {
  if (!tr) return [];
  const out = [];
  if (tr.summary) out.push({ section: "Summary", line: tr.summary });
  for (const g of tr.skills || []) for (const l of g.items || []) out.push({ section: `Skills · ${g.category}`, line: l });
  for (const p of tr.projects || []) for (const l of p.bullets || []) out.push({ section: `Project · ${p.name}`, line: l });
  for (const e of tr.experience || []) for (const l of e.bullets || []) out.push({ section: `Experience · ${e.title}`, line: l });
  for (const l of tr.certifications || []) out.push({ section: "Certifications", line: l });
  for (const l of tr.achievements || []) out.push({ section: "Achievements", line: l });
  return out;
}

function findLine(tr, lineId) {
  return allLines(tr).find((x) => x.line.id === lineId) || null;
}

/** A line goes into the PDF when it was found in the resume or the user confirmed it. */
const included = (l) => l && l.text && (l.verified || l.confirmed) && !l.removed;

/** Converts the stored tailored resume into the cv object pdf.service's buildHtml() expects. */
function tailoredToCv(tr, report) {
  const skillLines = (tr.skills || [])
    .map((g) => ({ category: g.category, items: (g.items || []).filter(included).map((i) => i.text) }))
    .filter((g) => g.items.length)
    .map((g) => `${g.category}: ${g.items.join(", ")}`);

  const projectLines = (tr.projects || []).flatMap((p) => {
    const bullets = (p.bullets || []).filter(included).map((b) => b.text);
    if (!bullets.length) return [];
    return [`• ${p.name}${p.tech ? ` | ${p.tech}` : ""}`, ...bullets];
  });

  const expLines = (tr.experience || []).flatMap((e) => {
    const bullets = (e.bullets || []).filter(included).map((b) => b.text);
    return [`• ${e.title}${e.company ? ` | ${e.company}` : ""}`, ...(e.duration ? [e.duration] : []), ...bullets];
  });

  const eduLines = (tr.education || []).flatMap((e) => [
    `• ${e.institution}`,
    ...(e.degree ? [e.degree] : []),
    ...(e.duration ? [e.duration] : []),
  ]);

  return {
    name: tr.name || "Candidate",
    targetTitle: report.title || "",
    contact: { ...tr.contact, portfolio: "" },
    summaryLines: included(tr.summary) ? [tr.summary.text] : [],
    projectLines,
    expLines,
    skillLines,
    eduLines,
    certLines: (tr.certifications || []).filter(included).map((l) => l.text),
    extraLines: (tr.achievements || []).filter(included).map((l) => `• ${l.text}`),
    hasStructure: true,
    rawFallback: "",
    self: "",
  };
}

/** Counts for the UI header: how many lines are traced, unverified, confirmed. */
function proofSummary(tr) {
  const lines = allLines(tr).map((x) => x.line);
  return {
    total: lines.length,
    verified: lines.filter((l) => l.verified).length,
    unverified: lines.filter((l) => !l.verified && !l.confirmed && !l.removed).length,
    confirmed: lines.filter((l) => !l.verified && l.confirmed).length,
  };
}

module.exports = {
  generateTailoredResume,
  verifyTailoredResume,
  tailoredToCv,
  allLines,
  findLine,
  proofSummary,
  checkLine,
  newId,
};
