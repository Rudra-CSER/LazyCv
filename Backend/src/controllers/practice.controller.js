/**
 * Feature 1: "Defend your CV" — a mock interview about your own resume lines.
 */
const practiceSessionModel = require("../models/practiceSession.model");
const interViewReportModel = require("../models/interviewReport.model");
const { openingQuestion, evaluate } = require("../services/practice.service");
const { findLine } = require("../services/resume.service");
const { loadOwnedReport, isValidId, sendError } = require("./helpers");

const MAX_ANSWER = 3000;

async function loadOwnedSession(req, res) {
  const { sessionId } = req.params;
  if (!isValidId(sessionId)) {
    res.status(404).json({ message: "Practice session not found" });
    return null;
  }
  const session = await practiceSessionModel.findOne({ _id: sessionId, user: req.user.id });
  if (!session) res.status(404).json({ message: "Practice session not found" });
  return session;
}

/** @route GET /api/interview/:interviewId/practice */
async function listSessionsController(req, res) {
  try {
    const report = await loadOwnedReport(req, res);
    if (!report) return;
    const sessions = await practiceSessionModel.find({ report: report._id, user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ sessions });
  } catch (error) {
    return sendError(res, error, "Failed to load practice sessions");
  }
}

/** @route POST /api/interview/:interviewId/practice  body: { lineId } */
async function startSessionController(req, res) {
  try {
    const report = await loadOwnedReport(req, res);
    if (!report) return;
    if (!report.tailoredResume) return res.status(409).json({ message: "Build your tailored resume first" });

    const found = findLine(report.tailoredResume, String(req.body.lineId || ""));
    if (!found) return res.status(404).json({ message: "Resume line not found" });

    const question = await openingQuestion({
      bulletText: found.line.text,
      jobTitle: report.title,
      jobDescription: report.jobDescription,
    });

    const session = await practiceSessionModel.create({
      user: req.user.id,
      report: report._id,
      bulletId: found.line.id,
      bulletText: found.line.text,
      turns: [{ question }],
    });
    res.status(201).json({ session });
  } catch (error) {
    return sendError(res, error, "Failed to start practice");
  }
}

/** @route POST /api/interview/practice/:sessionId/answer  body: { answer } */
async function answerController(req, res) {
  try {
    const session = await loadOwnedSession(req, res);
    if (!session) return;
    if (session.status === "done") return res.status(409).json({ message: "This practice session is finished" });

    const answer = String(req.body.answer || "").trim().slice(0, MAX_ANSWER);
    if (!answer) return res.status(400).json({ message: "Write or say an answer first" });

    const report = await interViewReportModel.findOne({ _id: session.report, user: req.user.id }).select("title");
    const last = session.turns[session.turns.length - 1];
    last.answer = answer;

    const result = await evaluate({
      bulletText: session.bulletText,
      jobTitle: report ? report.title : "this role",
      turns: session.turns.map((t) => ({ question: t.question, answer: t.answer })),
    });

    last.feedback = result.feedback;
    session.score = result.score;
    session.verdict = result.verdict;
    session.summary = result.summary;
    session.revisedBullet = result.revisedBullet;

    if (result.done) {
      session.status = "done";
      // Record the defensibility score on the resume line
      const full = await interViewReportModel.findOne({ _id: session.report, user: req.user.id });
      const found = full && full.tailoredResume && findLine(full.tailoredResume, session.bulletId);
      if (found) {
        found.line.defensibility = result.score;
        full.markModified("tailoredResume");
        await full.save();
      }
    } else {
      session.turns.push({ question: result.followUp });
    }

    await session.save();
    res.status(200).json({ session });
  } catch (error) {
    return sendError(res, error, "Failed to check your answer");
  }
}

/** @route POST /api/interview/practice/:sessionId/apply — use the suggested rewrite on the resume */
async function applyController(req, res) {
  try {
    const session = await loadOwnedSession(req, res);
    if (!session) return;
    if (session.status !== "done" || !session.revisedBullet) {
      return res.status(409).json({ message: "There's no suggested rewrite to apply" });
    }
    const report = await interViewReportModel.findOne({ _id: session.report, user: req.user.id });
    const found = report && report.tailoredResume && findLine(report.tailoredResume, session.bulletId);
    if (!found) return res.status(404).json({ message: "That resume line no longer exists" });

    found.line.text = session.revisedBullet;
    found.line.origin = "practice";
    found.line.confirmed = true; // backed by the user's own answers
    found.line.defensibility = session.score;
    report.markModified("tailoredResume");
    await report.save();

    session.applied = true;
    await session.save();
    res.status(200).json({ session, tailoredResume: report.tailoredResume });
  } catch (error) {
    return sendError(res, error, "Failed to apply the rewrite");
  }
}

module.exports = { listSessionsController, startSessionController, answerController, applyController };
