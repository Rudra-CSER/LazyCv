const mongoose = require("mongoose");
const interViewReportModel = require("../models/interviewReport.model");

/** Loads a report that belongs to the logged-in user, or answers 404 and returns null. */
async function loadOwnedReport(req, res, idParam = "interviewId") {
  const id = req.params[idParam];
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(404).json({ message: "Interview report not found" });
    return null;
  }
  const report = await interViewReportModel.findOne({ _id: id, user: req.user.id });
  if (!report) {
    res.status(404).json({ message: "Interview report not found" });
    return null;
  }
  return report;
}

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

/**
 * Sends a clean error. Errors from the AI layer carry a status
 * (503 when no API key is set, 502 when the model's answer is unusable).
 */
function sendError(res, err, fallbackMessage) {
  const status = Number(err && err.status);
  if (status >= 400 && status < 600) {
    return res.status(status).json({ message: err.message || fallbackMessage, code: err.name });
  }
  console.error(fallbackMessage, err);
  return res.status(500).json({ message: fallbackMessage });
}

/** resumeText + selfDescription: everything the candidate wrote about themselves. */
function candidateSource(report) {
  return [report.resumeText, report.selfDescription].filter(Boolean).join("\n\n");
}

module.exports = { loadOwnedReport, isValidId, sendError, candidateSource };
