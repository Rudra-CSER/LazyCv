/**
 * ai.service.js — the interview report.
 *
 * Builds the report for one job: requirement checklist (feature 3),
 * technical and behavioral questions (behavioral answers built only from the
 * user's own story bank, feature 7), skill gaps, prep plan and job title.
 */
const { z } = require("zod");
const { generateStructured } = require("./llm.service");

const requirementShape = z.object({
  text: z.string().describe("One requirement from the job description, in a short plain sentence"),
  skill: z.string().describe("The core skill or topic in 1-3 words, e.g. 'Docker', 'System design', 'React'"),
  importance: z.enum(["must", "nice"]).describe("'must' if the job requires it, 'nice' if preferred or a bonus"),
  status: z.enum(["met", "partial", "missing"]).describe("Whether the candidate's own material shows this"),
  evidence: z
    .string()
    .describe("A short exact quote from the candidate's resume or self-description that shows it. Empty string if missing"),
});

const behavioralShape = z.object({
  question: z.string().describe("A behavioral interview question"),
  intention: z.string().describe("What the interviewer wants to learn"),
  storyIndex: z
    .number()
    .describe("Index of the story from the story bank this answer uses, or -1 if no story fits"),
  answer: z
    .string()
    .describe(
      "A STAR answer built only from that story's facts. If storyIndex is -1, say which kind of story the candidate should add and give a short outline, without inventing events"
    ),
});

const technicalShape = z.object({
  question: z.string().describe("A technical interview question relevant to the role"),
  intention: z.string().describe("The interviewer's intention behind asking this question"),
  answer: z.string().describe("A strong answer covering key points and approach"),
});

const gapShape = z.object({
  skill: z.string().describe("A skill the candidate lacks compared to the job requirements"),
  severity: z.enum(["low", "medium", "high"]).describe("How critical this gap is for the role"),
});

const planDayShape = z.object({
  day: z.number().describe("Day number, starting from 1"),
  focus: z.string().describe("The main topic for this day"),
  task: z.string().describe("Specific actionable tasks for this day"),
});

const interviewReportSchema = z.object({
  title: z.string().describe("The job title from the job description"),
  requirements: z
    .array(requirementShape)
    .describe("Every distinct requirement in the job description, 6 to 15 items, must-haves first"),
  technicalQuestions: z.array(technicalShape).describe("6 to 8 technical questions"),
  behavioralQuestions: z.array(behavioralShape).describe("4 to 6 behavioral questions"),
  skillGaps: z.array(gapShape).describe("Skills the candidate lacks, with severity"),
  preparationPlan: z.array(planDayShape).describe("A 5 to 7 day preparation plan"),
});

function formatStories(stories) {
  if (!stories || !stories.length) return "The candidate has no saved stories yet.";
  return stories
    .map(
      (s, i) =>
        `[${i}] ${s.title}\n  Situation: ${s.situation || "-"}\n  Task: ${s.task || "-"}\n  Action: ${s.action || "-"}\n  Result: ${s.result || "-"}`
    )
    .join("\n");
}

function mapStories(behavioral, stories) {
  return (behavioral || []).map((q) => {
    const story = Number.isInteger(q.storyIndex) && q.storyIndex >= 0 ? stories[q.storyIndex] : null;
    return {
      question: q.question,
      intention: q.intention,
      answer: q.answer,
      storyId: story ? story._id : null,
      storyTitle: story ? story.title : "",
    };
  });
}

/**
 * @returns {Promise<object>} fields to save on the InterViewReport
 *          (matchScore is computed by the caller from `requirements`)
 */
async function generateInterviewReport(resume, jobDescription, selfDescription, stories = []) {
  const prompt = `Build an interview preparation report for this candidate and job.

<job_description>
${jobDescription}
</job_description>

<candidate_resume>
${resume || "No resume provided"}
</candidate_resume>

<candidate_self_description>
${selfDescription || "No self-description provided"}
</candidate_self_description>

<story_bank>
${formatStories(stories)}
</story_bank>

How to label requirements:
- "met": the candidate's material clearly shows it. Quote the words that show it in "evidence".
- "partial": related or weaker evidence (a course, a small project, a neighbouring tool). Quote it.
- "missing": nothing in their material shows it. Leave "evidence" empty.
Quotes must be copied from the candidate's material, not paraphrased.

Behavioral answers must use only the facts in the story bank. Do not invent events, numbers or employers.`;

  const result = await generateStructured({
    schema: interviewReportSchema,
    prompt,
    effort: "medium",
  });

  return {
    title: result.title,
    requirements: result.requirements,
    technicalQuestions: result.technicalQuestions,
    behavioralQuestions: mapStories(result.behavioralQuestions, stories),
    skillGaps: result.skillGaps,
    preparationPlan: result.preparationPlan,
  };
}

/** Feature 3: rebuild the prep plan around the requirements the user chose to learn. */
async function generatePreparationPlan(report, plannedRequirements) {
  const schema = z.object({ preparationPlan: z.array(planDayShape).describe("A 5 to 7 day preparation plan") });
  const planned = plannedRequirements.map((r) => `- ${r.skill}: ${r.text}`).join("\n") || "- none";
  const gaps = (report.requirements || [])
    .filter((r) => r.status !== "met")
    .map((r) => `- ${r.skill} (${r.importance}, ${r.status})`)
    .join("\n");

  const prompt = `Write a new day-by-day interview preparation plan for the role "${report.title}".

The candidate has decided to learn these before the interview, so give them most of the time:
${planned}

Other gaps, for context:
${gaps || "- none"}

Each day should have concrete tasks a student can finish in 2 to 4 hours.`;

  const result = await generateStructured({ schema, prompt, effort: "low", maxTokens: 8000 });
  return result.preparationPlan;
}

/** Feature 7: rebuild behavioral answers for an existing report from the current story bank. */
async function generateBehavioralAnswers(report, stories) {
  const schema = z.object({ behavioralQuestions: z.array(behavioralShape) });
  const questions = (report.behavioralQuestions || []).map((q, i) => `${i + 1}. ${q.question}`).join("\n");

  const prompt = `Answer these behavioral interview questions for the role "${report.title}" using only the candidate's own stories.

<questions>
${questions || "Write 4 to 6 likely behavioral questions for this role first."}
</questions>

<story_bank>
${formatStories(stories)}
</story_bank>

Keep each question's wording. Pick the best story for each (storyIndex), or -1 if none fits. Use only facts in the story.`;

  const result = await generateStructured({ schema, prompt, effort: "low", maxTokens: 8000 });
  return mapStories(result.behavioralQuestions, stories);
}

module.exports = generateInterviewReport;
module.exports.generateInterviewReport = generateInterviewReport;
module.exports.generatePreparationPlan = generatePreparationPlan;
module.exports.generateBehavioralAnswers = generateBehavioralAnswers;
