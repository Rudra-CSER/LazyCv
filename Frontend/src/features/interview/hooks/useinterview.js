import { useCallback, useContext } from "react";
import { InterviewContext } from "../interview.context.jsx";
import {
  getAllInterviewReports,
  getInterviewReportById,
  generateInterviewReport,
  deleteInterviewReport,
  downloadInterviewPdf,
} from "../services/interview.api.js";

export const useInterview = () => {
  const context = useContext(InterviewContext);
  if (!context) throw new Error("useInterview must be used within InterviewProvider");
  const { report, setReport, reports, setReports, loading, setLoading } = context;

  /** Throws on failure so the page can show the server's message. */
  const generateReport = useCallback(
    async (input) => {
      setLoading(true);
      try {
        const created = await generateInterviewReport(input);
        setReport(created);
        setReports((list) => [
          { _id: created._id, title: created.title, matchScore: created.matchScore, createdAt: created.createdAt },
          ...list,
        ]);
        return created;
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setReport, setReports]
  );

  const getReportById = useCallback(
    async (id) => {
      const found = await getInterviewReportById(id);
      setReport(found);
      return found;
    },
    [setReport]
  );

  const getReports = useCallback(async () => {
    const list = await getAllInterviewReports();
    setReports(list);
    return list;
  }, [setReports]);

  const removeReport = useCallback(
    async (id) => {
      await deleteInterviewReport(id);
      setReports((list) => list.filter((r) => r._id !== id));
      setReport((current) => (current && current._id === id ? null : current));
    },
    [setReports, setReport]
  );

  const downloadPdf = useCallback(async (id, title) => {
    const blob = await downloadInterviewPdf(id);
    if (blob.type && blob.type !== "application/pdf") throw new Error("The server didn't send a PDF");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(title || "resume").replace(/[^\w-]+/g, "-").toLowerCase()}-resume.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, []);

  return { report, setReport, reports, setReports, loading, generateReport, getReportById, getReports, removeReport, downloadPdf };
};
