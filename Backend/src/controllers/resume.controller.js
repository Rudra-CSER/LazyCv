/**
 * Feature 2 (proof-linked tailoring) and feature 6 (recruiter skim simulator).
 */
const {
  generateTailoredResume,
  verifyTailoredResume,
  tailoredToCv,
  findLine,
  proofSummary,
} = require("../services/resume.service");
const { renderSkim } = require("../services/pdf.service");
const { analyseSkim } = require("../utils/skim");
const { normaliseSkill } = require("../utils/scoring");
const { loadOwnedReport, sendError, candidateSource } = require("./helpers");

const MAX_LINE = 400;

function payload(report) {
  return {
    tailoredResume: report.tailoredResume,
    tailoredAt: report.tailoredAt,
    proof: report.tailoredResume ? proofSummary(report.tailoredResume) : null,
  };
}

/** @route GET /api/interview/:interviewId/resume */
async function getResumeController(req, res) {
  try {
    const report = await loadOwnedReport(req, res);
    if (!report) return;
    res.status(200).json(payload(report));
  } catch (error) {
    return sendError(res, error, "Failed to load the tailored resume");
  }
}

/** @route POST /api/interview/:interviewId/resume — (re)build the tailored resume */
async function buildResumeController(req, res) {
  try {
    const report = await loadOwnedReport(req, res);
    if (!report) return;
    const source = candidateSource(report);
    if (!source.trim()) {
      return res.status(400).json({ message: "This report has no resume or self-description to tailor" });
    }

    // Keep projects the user proved on GitHub (feature 4) across a rebuild
    const keptProof = (report.tailoredResume?.projects || []).filter((p) => p.origin === "proof");

    const raw = await generateTailoredResume(report.resumeText, report.jobDescription, report.selfDescription, report.title);
    const tailored = verifyTailoredResume(raw, source);
    tailored.projects = [...keptProof, ...tailored.projects];

    report.tailoredResume = tailored;
    report.tailoredAt = new Date();
    report.markModified("tailoredResume");
    await report.save();
    res.status(200).json(payload(report));
  } catch (error) {
    return sendError(res, error, "Failed to tailor your resume");
  }
}

/**
 * @route PATCH /api/interview/:interviewId/resume/lines/:lineId
 * body: { text?, confirmed?, removed? }
 * Editing a line's text counts as the user vouching for it.
 */
async function updateLineController(req, res) {
  try {
    const report = await loadOwnedReport(req, res);
    if (!report) return;
    if (!report.tailoredResume) return res.status(404).json({ message: "No tailored resume yet" });

    const found = findLine(report.tailoredResume, req.params.lineId);
    if (!found) return res.status(404).json({ message: "Line not found" });
    const { line } = found;

    if (typeof req.body.text === "string") {
      const text = req.body.text.trim().slice(0, MAX_LINE);
      if (!text) return res.status(400).json({ message: "A line can't be empty. Remove it instead." });
      if (text !== line.text) {
        line.text = text;
        line.origin = "edited";
        line.confirmed = true;
      }
    }
    if (typeof req.body.confirmed === "boolean") line.confirmed = req.body.confirmed;
    if (typeof req.body.removed === "boolean") line.removed = req.body.removed;

    report.markModified("tailoredResume");
    await report.save();
    res.status(200).json(payload(report));
  } catch (error) {
    return sendError(res, error, "Failed to update the line");
  }
}

/**
 * Feature 6. @route GET /api/interview/:interviewId/skim
 * Renders page one and shows what a recruiter sees in the first seconds.
 */
async function skimController(req, res) {
  try {
    const report = await loadOwnedReport(req, res);
    if (!report) return;
    if (!report.tailoredResume) {
      return res.status(409).json({ message: "Build your tailored resume first" });
    }

    const seen = new Set();
    const terms = [...(report.requirements || [])]
      .sort((a, b) => (a.importance === "must" ? 0 : 1) - (b.importance === "must" ? 0 : 1))
      .filter((r) => {
        const key = normaliseSkill(r.skill);
        if (!key || key.length < 2 || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 15)
      .map((r) => ({ keyword: r.skill.trim(), importance: r.importance }));

    if (!terms.length) {
      return res.status(409).json({ message: "This report has no requirement list. Generate a new report to use the skim view." });
    }

    const layout = await renderSkim(tailoredToCv(report.tailoredResume, report), terms.map((t) => t.keyword));
    res.status(200).json({ skim: analyseSkim(layout, terms) });
  } catch (error) {
    return sendError(res, error, "Failed to render the skim view");
  }
}

module.exports = { getResumeController, buildResumeController, updateLineController, skimController };
