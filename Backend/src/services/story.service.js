/**
 * story.service.js — Feature 7: personal story bank.
 *
 * Pulls real STAR stories out of the user's resume, or builds one through a
 * short guided chat (at most five questions). Stories are saved once and every
 * report's behavioral answers are built only from them.
 */
const { z } = require("zod");
const { generateStructured } = require("./llm.service");

const storyShape = z.object({
  title: z.string().describe("A short name for the story, e.g. 'Fixed the flaky payment tests'"),
  situation: z.string().describe("Context, from the candidate's own words. Empty string if unknown"),
  task: z.string().describe("What they were responsible for. Empty string if unknown"),
  action: z.string().describe("What they did themselves. Empty string if unknown"),
  result: z.string().describe("The outcome, with numbers only if the candidate gave them. Empty string if unknown"),
  skills: z.array(z.string()).describe("2-5 skills or qualities this story shows, e.g. 'ownership', 'debugging'"),
});

async function extractFromResume({ resumeText, selfDescription, existingTitles = [] }) {
  const schema = z.object({ stories: z.array(storyShape).describe("2 to 5 stories") });
  const prompt = `Find the strongest stories in this candidate's material that could answer behavioral interview questions.

<candidate_resume>
${resumeText || "Not provided"}
</candidate_resume>

<candidate_self_description>
${selfDescription || "Not provided"}
</candidate_self_description>

${existingTitles.length ? `They already saved these, so skip them: ${existingTitles.join("; ")}` : ""}

Use only what the material says. Leave a STAR part as an empty string when the material doesn't say it; the candidate will fill it in.`;
  const out = await generateStructured({ schema, prompt, effort: "low", maxTokens: 6000 });
  return out.stories;
}

const MAX_GUIDE_QUESTIONS = 5;

async function guideNext(turns) {
  const schema = z.object({
    done: z.boolean().describe("True when there is enough for a full STAR story or the question limit is reached"),
    question: z.string().describe("The next short question if not done, else empty string"),
    story: storyShape.describe("The story so far, built only from the answers"),
  });
  const transcript = turns.map((t, i) => `Q${i + 1}: ${t.question}\nA${i + 1}: ${t.answer}`).join("\n\n");
  const left = MAX_GUIDE_QUESTIONS - turns.length;

  const prompt = `Help a student turn one experience into a STAR interview story by asking short, friendly questions.

<conversation>
${transcript || "(nothing yet)"}
</conversation>

${turns.length === 0 ? "Start by asking them to describe a time they solved a hard problem, led something, or handled a setback." : ""}
${left <= 0 ? "The question limit is reached: set done to true." : `You may ask up to ${left} more question(s). Ask about the part of STAR that is weakest.`}
Build the story only from what they said.`;

  const out = await generateStructured({ schema, prompt, effort: "low", maxTokens: 3000 });
  if (left <= 0) out.done = true;
  return out;
}

module.exports = { extractFromResume, guideNext, MAX_GUIDE_QUESTIONS };
