/**
 * Feature 4: gap-to-proof GitHub projects.
 * A weekend project that would prove a missing skill, checked against the user's public repo.
 */
const proofProjectModel = require("../models/proofProject.model");
const interViewReportModel = require("../models/interviewReport.model");
const { generateBrief, parseGithubUrl, fetchRepoSnapshot, checkRepoAgainstBrief } = require("../services/proofProject.service");
const { newId } = require("../services/resume.service");
const { loadOwnedReport, isValidId, sendError } = require("./helpers");

async function loadOwnedProject(req, res) {
  const { projectId } = req.params;
  if (!isValidId(projectId)) {
    res.status(404).json({ message: "Proof project not found" });
    return null;
  }
  const project = await proofProjectModel.findOne({ _id: projectId, user: req.user.id });
  if (!project) res.status(404).json({ message: "Proof project not found" });
  return project;
}

/** @route GET /api/interview/:interviewId/proof */
async function listProofController(req, res) {
  try {
    const report = await loadOwnedReport(req, res);
    if (!report) return;
    const projects = await proofProjectModel.find({ report: report._id, user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ projects });
  } catch (error) {
    return sendError(res, error, "Failed to load proof projects");
  }
}

/** @route POST /api/interview/:interviewId/proof  body: { skill } */
async function createProofController(req, res) {
  try {
    const report = await loadOwnedReport(req, res);
    if (!report) return;
    const skill = String(req.body.skill || "").trim().slice(0, 80);
    if (!skill) return res.status(400).json({ message: "Pick a skill to prove" });

    const brief = await generateBrief({
      skill,
      jobTitle: report.title,
      jobDescription: report.jobDescription,
      resumeText: report.resumeText,
    });
    const hours = Number(brief.estimatedHours);
    const project = await proofProjectModel.create({
      user: req.user.id,
      report: report._id,
      skill,
      title: brief.title,
      summary: brief.summary,
      scope: brief.scope,
      acceptance: brief.acceptance,
      resumeLine: brief.resumeLine,
      estimatedHours: Number.isFinite(hours) ? Math.min(Math.max(Math.round(hours), 2), 40) : null,
    });
    res.status(201).json({ project });
  } catch (error) {
    return sendError(res, error, "Failed to plan a proof project");
  }
}

/** @route POST /api/interview/proof/:projectId/verify  body: { repoUrl } */
async function verifyProofController(req, res) {
  try {
    const project = await loadOwnedProject(req, res);
    if (!project) return;
    const parsed = parseGithubUrl(req.body.repoUrl);
    if (!parsed) {
      return res.status(400).json({ message: "Use a public repo link like https://github.com/you/project" });
    }
    const snapshot = await fetchRepoSnapshot(parsed);
    const result = await checkRepoAgainstBrief(project, snapshot);

    project.repoUrl = `https://github.com/${parsed.owner}/${parsed.repo}`;
    project.check = {
      passed: Boolean(result.passed),
      met: result.met || [],
      unmet: result.unmet || [],
      notes: result.notes || "",
      checkedAt: new Date(),
    };
    await project.save();
    res.status(200).json({ project });
  } catch (error) {
    return sendError(res, error, "Failed to check the repo");
  }
}

/** @route POST /api/interview/proof/:projectId/add — put a checked project on the tailored resume */
async function addProofToResumeController(req, res) {
  try {
    const project = await loadOwnedProject(req, res);
    if (!project) return;
    if (!project.check || project.check.passed !== true) {
      return res.status(409).json({ message: "The repo has to pass the check first" });
    }
    const report = await interViewReportModel.findOne({ _id: project.report, user: req.user.id });
    if (!report) return res.status(404).json({ message: "Report not found" });
    if (!report.tailoredResume) return res.status(409).json({ message: "Build your tailored resume first" });

    const repoName = project.repoUrl.replace("https://github.com/", "");
    const tr = report.tailoredResume;
    tr.projects = (tr.projects || []).filter((p) => p.proofProjectId !== String(project._id));
    tr.projects.unshift({
      id: newId(),
      name: project.title,
      tech: project.skill,
      origin: "proof",
      proofProjectId: String(project._id),
      repoUrl: project.repoUrl,
      bullets: [
        {
          id: newId(),
          text: project.resumeLine,
          sourceQuote: "",
          sourceLine: `Checked on GitHub: ${repoName}`,
          verified: true,
          issue: "",
          confirmed: true,
          origin: "proof",
          defensibility: null,
        },
      ],
    });
    report.markModified("tailoredResume");
    await report.save();

    project.addedToResume = true;
    await project.save();
    res.status(200).json({ project, tailoredResume: report.tailoredResume });
  } catch (error) {
    return sendError(res, error, "Failed to add the project to your resume");
  }
}

/** @route DELETE /api/interview/proof/:projectId */
async function deleteProofController(req, res) {
  try {
    const project = await loadOwnedProject(req, res);
    if (!project) return;
    await project.deleteOne();
    res.status(200).json({ message: "Deleted" });
  } catch (error) {
    return sendError(res, error, "Failed to delete the proof project");
  }
}

module.exports = {
  listProofController,
  createProofController,
  verifyProofController,
  addProofToResumeController,
  deleteProofController,
};
