const pdfParse = require("pdf-parse");
const {
  generateInterviewReport,
  generatePreparationPlan,
  generateBehavioralAnswers,
} = require("../services/ai.service");
const { generatePdf, generatePdfFromCv } = require("../services/pdf.service");
const { generateTailoredResume, verifyTailoredResume, tailoredToCv } = require("../services/resume.service");
const { getModel } = require("../services/llm.service");
const interViewReportModel = require("../models/interviewReport.model");
const storyModel = require("../models/story.model");
const practiceSessionModel = require("../models/practiceSession.model");
const proofProjectModel = require("../models/proofProject.model");
const { computeMatchScore } = require("../utils/scoring");
const { buildGapRadar } = require("../utils/insights");
const { loadOwnedReport, sendError, candidateSource } = require("./helpers");

const MAX_TEXT = 15000;

/**
 * @route POST /api/interview
 * Generates a report from a job description plus a resume PDF and/or a self-description.
 */
async function generateInterviewReportController(req, res) {
  try {
    const jobDescription = String(req.body.jobDescription || "").trim();
    const selfDescription = String(req.body.selfDescription || "").trim();

    if (!jobDescription) {
      return res.status(400).json({ message: "Job description is required" });
    }
    if (!req.file && !selfDescription) {
      return res.status(400).json({ message: "Either a resume file or a self-description is required" });
    }
    if (jobDescription.length > MAX_TEXT || selfDescription.length > MAX_TEXT) {
      return res.status(400).json({ message: "Text is too long. Keep each field under 15,000 characters." });
    }

    let resumeText = "";
    if (req.file) {
      const resumeContent = await pdfParse(req.file.buffer);
      resumeText = resumeContent.text.slice(0, 40000);
    }

    const stories = await storyModel.find({ user: req.user.id }).sort({ updatedAt: -1 }).limit(20).lean();

    const ai = await generateInterviewReport(resumeText, jobDescription, selfDescription, stories);

    const interviewReport = await interViewReportModel.create({
      user: req.user.id,
      resumeText,
      selfDescription,
      jobDescription,
      ...ai,
      matchScore: computeMatchScore(ai.requirements),
      aiModel: getModel(),
    });

    res.status(201).json({
      message: "Interview report generated successfully",
      interviewReport,
    });
  } catch (error) {
    return sendError(res, error, "Failed to generate interview report");
  }
}

/** @route GET /api/interview/report/:interviewId */
async function generateInterviewReportByIdController(req, res) {
  try {
    const interviewReport = await loadOwnedReport(req, res);
    if (!interviewReport) return;
    res.status(200).json({
      message: "Interview report fetched successfully",
      interviewReport,
    });
  } catch (error) {
    return sendError(res, error, "Failed to fetch interview report");
  }
}

/** @route GET /api/interview — summary list of the user's reports */
async function generateInterviewReportsController(req, res) {
  try {
    const interviewReports = await interViewReportModel
      .find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .select("title matchScore createdAt updatedAt tailoredAt");

    res.status(200).json({
      message: "Interview reports fetched successfully",
      interviewReports,
    });
  } catch (error) {
    return sendError(res, error, "Failed to fetch interview reports");
  }
}

/** @route DELETE /api/interview/report/:interviewId */
async function deleteInterviewReportController(req, res) {
  try {
    const report = await loadOwnedReport(req, res);
    if (!report) return;
    await Promise.all([
      practiceSessionModel.deleteMany({ report: report._id, user: req.user.id }),
      proofProjectModel.deleteMany({ report: report._id, user: req.user.id }),
      report.deleteOne(),
    ]);
    res.status(200).json({ message: "Report deleted" });
  } catch (error) {
    return sendError(res, error, "Failed to delete report");
  }
}

/**
 * @route GET /api/interview/pdf/:interviewId
 * Downloads the saved tailored resume as a PDF. Only lines that were traced to
 * the user's resume, or that they confirmed, are printed. If no tailored resume
 * has been made yet, one is made and saved first. If the AI is unavailable, the
 * raw resume text is rendered instead so the user always gets a file.
 */
async function downloadInterviewPdfController(req, res) {
  try {
    const report = await loadOwnedReport(req, res);
    if (!report) return;

    let pdfBuffer;
    try {
      if (!report.tailoredResume) {
        const raw = await generateTailoredResume(
          report.resumeText,
          report.jobDescription,
          report.selfDescription,
          report.title
        );
        report.tailoredResume = verifyTailoredResume(raw, candidateSource(report));
        report.tailoredAt = new Date();
        report.markModified("tailoredResume");
        await report.save();
      }
      pdfBuffer = await generatePdfFromCv(tailoredToCv(report.tailoredResume, report));
    } catch (aiErr) {
      console.warn("Tailored render failed, falling back to raw resume render:", aiErr.message);
      pdfBuffer = await generatePdf(report);
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="resume-${report._id}.pdf"`);
    res.setHeader("Content-Length", pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (error) {
    return sendError(res, error, "Failed to generate PDF");
  }
}

/**
 * Feature 3. @route PUT /api/interview/:interviewId/planned
 * Saves which missing requirements the user plans to learn. Returns the what-if score.
 */
async function savePlannedController(req, res) {
  try {
    const report = await loadOwnedReport(req, res);
    if (!report) return;
    const valid = new Set(report.requirements.map((r) => String(r._id)));
    const ids = (Array.isArray(req.body.plannedRequirementIds) ? req.body.plannedRequirementIds : [])
      .map(String)
      .filter((id) => valid.has(id));
    report.plannedRequirementIds = [...new Set(ids)];
    await report.save();
    res.status(200).json({
      plannedRequirementIds: report.plannedRequirementIds,
      matchScore: report.matchScore,
      whatIfScore: computeMatchScore(report.requirements, report.plannedRequirementIds),
    });
  } catch (error) {
    return sendError(res, error, "Failed to save your plan");
  }
}

/**
 * Feature 3. @route POST /api/interview/:interviewId/plan
 * Rebuilds the prep plan around the requirements the user plans to learn.
 */
async function rebuildPlanController(req, res) {
  try {
    const report = await loadOwnedReport(req, res);
    if (!report) return;
    const planned = new Set(report.plannedRequirementIds || []);
    const plannedReqs = report.requirements.filter((r) => planned.has(String(r._id)));
    if (!plannedReqs.length) {
      return res.status(400).json({ message: "Pick at least one skill you plan to learn first" });
    }
    report.preparationPlan = await generatePreparationPlan(report, plannedReqs);
    await report.save();
    res.status(200).json({ preparationPlan: report.preparationPlan });
  } catch (error) {
    return sendError(res, error, "Failed to rebuild the prep plan");
  }
}

/**
 * Feature 7. @route POST /api/interview/:interviewId/behavioral
 * Rebuilds this report's behavioral answers from the user's current story bank.
 */
async function rebuildBehavioralController(req, res) {
  try {
    const report = await loadOwnedReport(req, res);
    if (!report) return;
    const stories = await storyModel.find({ user: req.user.id }).sort({ updatedAt: -1 }).limit(20).lean();
    if (!stories.length) {
      return res.status(400).json({ message: "Add at least one story to your story bank first" });
    }
    report.behavioralQuestions = await generateBehavioralAnswers(report, stories);
    await report.save();
    res.status(200).json({ behavioralQuestions: report.behavioralQuestions });
  } catch (error) {
    return sendError(res, error, "Failed to rebuild behavioral answers");
  }
}

/**
 * Feature 5. @route GET /api/interview/insights
 * Gap radar across all of the user's reports.
 */
async function insightsController(req, res) {
  try {
    const reports = await interViewReportModel
      .find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(100)
      .select("title matchScore createdAt skillGaps requirements")
      .lean();
    res.status(200).json({ insights: buildGapRadar(reports) });
  } catch (error) {
    return sendError(res, error, "Failed to build insights");
  }
}

module.exports = {
  generateInterviewReportController,
  generateInterviewReportByIdController,
  generateInterviewReportsController,
  deleteInterviewReportController,
  downloadInterviewPdfController,
  savePlannedController,
  rebuildPlanController,
  rebuildBehavioralController,
  insightsController,
};
