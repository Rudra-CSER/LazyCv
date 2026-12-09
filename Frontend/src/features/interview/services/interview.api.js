import { api } from "../../../services/api.js";

const AI_TIMEOUT = 180000;

/* ---------- Reports ---------- */
export async function generateInterviewReport({ jobDescription, selfDescription, resumeFile }) {
  const form = new FormData();
  form.append("jobDescription", jobDescription);
  form.append("selfDescription", selfDescription || "");
  if (resumeFile) form.append("resume", resumeFile);
  const { data } = await api.post("/api/interview", form, { timeout: AI_TIMEOUT });
  return data.interviewReport;
}
export async function getInterviewReportById(id) {
  const { data } = await api.get(`/api/interview/report/${id}`);
  return data.interviewReport;
}
export async function getAllInterviewReports() {
  const { data } = await api.get("/api/interview");
  return data.interviewReports;
}
export async function deleteInterviewReport(id) {
  await api.delete(`/api/interview/report/${id}`);
}
export async function downloadInterviewPdf(id) {
  const { data } = await api.get(`/api/interview/pdf/${id}`, { responseType: "blob", timeout: AI_TIMEOUT });
  return data;
}
export async function getInsights() {
  const { data } = await api.get("/api/interview/insights");
  return data.insights;
}

/* ---------- Feature 3: what-if ---------- */
export async function savePlanned(id, plannedRequirementIds) {
  const { data } = await api.put(`/api/interview/${id}/planned`, { plannedRequirementIds });
  return data;
}
export async function rebuildPlan(id) {
  const { data } = await api.post(`/api/interview/${id}/plan`, {}, { timeout: AI_TIMEOUT });
  return data.preparationPlan;
}

/* ---------- Feature 7: behavioral from stories ---------- */
export async function rebuildBehavioral(id) {
  const { data } = await api.post(`/api/interview/${id}/behavioral`, {}, { timeout: AI_TIMEOUT });
  return data.behavioralQuestions;
}

/* ---------- Feature 2: tailored resume ---------- */
export async function getTailoredResume(id) {
  const { data } = await api.get(`/api/interview/${id}/resume`);
  return data;
}
export async function buildTailoredResume(id) {
  const { data } = await api.post(`/api/interview/${id}/resume`, {}, { timeout: AI_TIMEOUT });
  return data;
}
export async function updateResumeLine(id, lineId, changes) {
  const { data } = await api.patch(`/api/interview/${id}/resume/lines/${lineId}`, changes);
  return data;
}

/* ---------- Feature 6: skim ---------- */
export async function getSkim(id) {
  const { data } = await api.get(`/api/interview/${id}/skim`, { timeout: AI_TIMEOUT });
  return data.skim;
}

/* ---------- Feature 1: defend your CV ---------- */
export async function listPractice(id) {
  const { data } = await api.get(`/api/interview/${id}/practice`);
  return data.sessions;
}
export async function startPractice(id, lineId) {
  const { data } = await api.post(`/api/interview/${id}/practice`, { lineId }, { timeout: AI_TIMEOUT });
  return data.session;
}
export async function answerPractice(sessionId, answer) {
  const { data } = await api.post(`/api/interview/practice/${sessionId}/answer`, { answer }, { timeout: AI_TIMEOUT });
  return data.session;
}
export async function applyPractice(sessionId) {
  const { data } = await api.post(`/api/interview/practice/${sessionId}/apply`);
  return data;
}

/* ---------- Feature 4: proof projects ---------- */
export async function listProof(id) {
  const { data } = await api.get(`/api/interview/${id}/proof`);
  return data.projects;
}
export async function createProof(id, skill) {
  const { data } = await api.post(`/api/interview/${id}/proof`, { skill }, { timeout: AI_TIMEOUT });
  return data.project;
}
export async function verifyProof(projectId, repoUrl) {
  const { data } = await api.post(`/api/interview/proof/${projectId}/verify`, { repoUrl }, { timeout: AI_TIMEOUT });
  return data.project;
}
export async function addProofToResume(projectId) {
  const { data } = await api.post(`/api/interview/proof/${projectId}/add`);
  return data;
}
export async function deleteProof(projectId) {
  await api.delete(`/api/interview/proof/${projectId}`);
}
