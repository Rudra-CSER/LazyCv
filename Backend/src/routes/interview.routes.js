const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const interview = require("../controllers/interview.controller");
const resume = require("../controllers/resume.controller");
const practice = require("../controllers/practice.controller");
const proof = require("../controllers/proof.controller");
const { upload } = require("../middleware/file.middleware");

const interviewRouter = express.Router();
const auth = authMiddleware.authUser;

/* ---------- Reports ---------- */
/** POST /api/interview — new report from resume (PDF), self-description and job description */
interviewRouter.post("/", auth, upload.single("resume"), interview.generateInterviewReportController);
/** GET /api/interview — the user's reports */
interviewRouter.get("/", auth, interview.generateInterviewReportsController);
/** GET /api/interview/insights — feature 5: gap radar across all reports */
interviewRouter.get("/insights", auth, interview.insightsController);
/** GET /api/interview/report/:interviewId */
interviewRouter.get("/report/:interviewId", auth, interview.generateInterviewReportByIdController);
/** DELETE /api/interview/report/:interviewId */
interviewRouter.delete("/report/:interviewId", auth, interview.deleteInterviewReportController);
/** GET /api/interview/pdf/:interviewId — download the tailored resume as a PDF */
interviewRouter.get("/pdf/:interviewId", auth, interview.downloadInterviewPdfController);

/* ---------- Practice and proof sessions (by their own id) ---------- */
interviewRouter.post("/practice/:sessionId/answer", auth, practice.answerController);
interviewRouter.post("/practice/:sessionId/apply", auth, practice.applyController);
interviewRouter.post("/proof/:projectId/verify", auth, proof.verifyProofController);
interviewRouter.post("/proof/:projectId/add", auth, proof.addProofToResumeController);
interviewRouter.delete("/proof/:projectId", auth, proof.deleteProofController);

/* ---------- Per-report features ---------- */
/** Feature 3: what-if planner */
interviewRouter.put("/:interviewId/planned", auth, interview.savePlannedController);
interviewRouter.post("/:interviewId/plan", auth, interview.rebuildPlanController);
/** Feature 7: rebuild behavioral answers from the story bank */
interviewRouter.post("/:interviewId/behavioral", auth, interview.rebuildBehavioralController);
/** Feature 2: proof-linked tailored resume */
interviewRouter.get("/:interviewId/resume", auth, resume.getResumeController);
interviewRouter.post("/:interviewId/resume", auth, resume.buildResumeController);
interviewRouter.patch("/:interviewId/resume/lines/:lineId", auth, resume.updateLineController);
/** Feature 6: recruiter skim view */
interviewRouter.get("/:interviewId/skim", auth, resume.skimController);
/** Feature 1: defend your CV */
interviewRouter.get("/:interviewId/practice", auth, practice.listSessionsController);
interviewRouter.post("/:interviewId/practice", auth, practice.startSessionController);
/** Feature 4: gap-to-proof projects */
interviewRouter.get("/:interviewId/proof", auth, proof.listProofController);
interviewRouter.post("/:interviewId/proof", auth, proof.createProofController);

module.exports = interviewRouter;
