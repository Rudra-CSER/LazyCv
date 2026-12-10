/**
 * Feature 7: story bank. Real STAR stories saved once and reused by every report.
 */
const storyModel = require("../models/story.model");
const interViewReportModel = require("../models/interviewReport.model");
const { extractFromResume, guideNext, MAX_GUIDE_QUESTIONS } = require("../services/story.service");
const { isValidId, sendError } = require("./helpers");

const LIMITS = { title: 140, situation: 2000, task: 2000, action: 3000, result: 2000 };
const MAX_STORIES = 60;

function clean(body) {
  const out = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    if (typeof body[key] === "string") out[key] = body[key].trim().slice(0, max);
  }
  if (Array.isArray(body.skills)) {
    out.skills = [...new Set(body.skills.map((s) => String(s).trim().slice(0, 40)).filter(Boolean))].slice(0, 12);
  }
  if (["resume", "chat", "manual"].includes(body.source)) out.source = body.source;
  return out;
}

async function listStoriesController(req, res) {
  try {
    const stories = await storyModel.find({ user: req.user.id }).sort({ updatedAt: -1 });
    res.status(200).json({ stories });
  } catch (error) {
    return sendError(res, error, "Failed to load your stories");
  }
}

async function createStoryController(req, res) {
  try {
    const data = clean(req.body || {});
    if (!data.title) return res.status(400).json({ message: "Give the story a title" });
    const count = await storyModel.countDocuments({ user: req.user.id });
    if (count >= MAX_STORIES) return res.status(400).json({ message: `You can keep up to ${MAX_STORIES} stories` });
    const story = await storyModel.create({ ...data, user: req.user.id });
    res.status(201).json({ story });
  } catch (error) {
    return sendError(res, error, "Failed to save the story");
  }
}

async function updateStoryController(req, res) {
  try {
    if (!isValidId(req.params.storyId)) return res.status(404).json({ message: "Story not found" });
    const data = clean(req.body || {});
    if ("title" in data && !data.title) return res.status(400).json({ message: "A story needs a title" });
    const story = await storyModel.findOneAndUpdate({ _id: req.params.storyId, user: req.user.id }, data, { new: true });
    if (!story) return res.status(404).json({ message: "Story not found" });
    res.status(200).json({ story });
  } catch (error) {
    return sendError(res, error, "Failed to update the story");
  }
}

async function deleteStoryController(req, res) {
  try {
    if (!isValidId(req.params.storyId)) return res.status(404).json({ message: "Story not found" });
    const story = await storyModel.findOneAndDelete({ _id: req.params.storyId, user: req.user.id });
    if (!story) return res.status(404).json({ message: "Story not found" });
    res.status(200).json({ message: "Deleted" });
  } catch (error) {
    return sendError(res, error, "Failed to delete the story");
  }
}

/**
 * POST /api/stories/extract  body: { reportId? }
 * Suggests stories from a report's resume. Nothing is saved until the user keeps one.
 */
async function extractStoriesController(req, res) {
  try {
    let resumeText = "";
    let selfDescription = "";
    if (req.body.reportId) {
      if (!isValidId(req.body.reportId)) return res.status(404).json({ message: "Report not found" });
      const report = await interViewReportModel
        .findOne({ _id: req.body.reportId, user: req.user.id })
        .select("resumeText selfDescription");
      if (!report) return res.status(404).json({ message: "Report not found" });
      resumeText = report.resumeText || "";
      selfDescription = report.selfDescription || "";
    } else {
      const latest = await interViewReportModel
        .findOne({ user: req.user.id })
        .sort({ createdAt: -1 })
        .select("resumeText selfDescription");
      resumeText = (latest && latest.resumeText) || "";
      selfDescription = (latest && latest.selfDescription) || "";
    }
    if (!resumeText.trim() && !selfDescription.trim()) {
      return res.status(409).json({ message: "Make a report with your resume first, or write a story by hand" });
    }
    const existing = await storyModel.find({ user: req.user.id }).select("title");
    const candidates = await extractFromResume({
      resumeText,
      selfDescription,
      existingTitles: existing.map((s) => s.title),
    });
    res.status(200).json({ candidates: (candidates || []).map((c) => ({ ...c, source: "resume" })) });
  } catch (error) {
    return sendError(res, error, "Failed to find stories in your resume");
  }
}

/** POST /api/stories/guide  body: { turns: [{question, answer}] } */
async function guideStoryController(req, res) {
  try {
    const turns = (Array.isArray(req.body.turns) ? req.body.turns : [])
      .slice(0, MAX_GUIDE_QUESTIONS)
      .map((t) => ({ question: String(t.question || "").slice(0, 500), answer: String(t.answer || "").slice(0, 3000) }));
    const out = await guideNext(turns);
    res.status(200).json({ ...out, maxQuestions: MAX_GUIDE_QUESTIONS });
  } catch (error) {
    return sendError(res, error, "Failed to continue the story");
  }
}

module.exports = {
  listStoriesController,
  createStoryController,
  updateStoryController,
  deleteStoryController,
  extractStoriesController,
  guideStoryController,
};
