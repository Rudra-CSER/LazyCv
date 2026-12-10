/**
 * practice.service.js — Feature 1: "Defend your CV".
 *
 * The AI interviews the user about one bullet of their tailored resume,
 * asks up to two follow-ups, then scores how defensible the bullet is and
 * suggests a rewrite: stronger (using only details the user gave in their
 * answers) or toned down (if they couldn't back the claim).
 */
const { z } = require("zod");
const { generateStructured } = require("./llm.service");

const MAX_TURNS = 3; // first question + up to two follow-ups

async function openingQuestion({ bulletText, jobTitle, jobDescription }) {
  const schema = z.object({
    question: z.string().describe("One probing interview question about this exact resume line"),
  });
  const prompt = `You are interviewing a candidate for "${jobTitle}". Ask one sharp question that tests whether they can back up this line from their resume:

"${bulletText}"

Job description, for context:
${String(jobDescription || "").slice(0, 4000)}

Ask what a sceptical interviewer would: how it was measured, what they personally did, trade-offs, or details only someone who did it would know. One question, no preamble.`;
  const out = await generateStructured({ schema, prompt, effort: "low", maxTokens: 2000 });
  return out.question;
}

const evaluationSchema = z.object({
  feedback: z.string().describe("Two sentences on the latest answer: what was convincing and what was missing"),
  needsFollowUp: z.boolean().describe("True if another question would reveal whether the claim holds"),
  followUp: z.string().describe("The next question if needsFollowUp is true, else empty string"),
  score: z.number().describe("0-100: how well the candidate can defend this line in a real interview, so far"),
  verdict: z
    .enum(["strong", "needs_detail", "tone_down"])
    .describe("strong = keep; needs_detail = true but vague, add specifics; tone_down = claim goes beyond what they could back"),
  summary: z.string().describe("One sentence the candidate can act on"),
  revisedBullet: z
    .string()
    .describe(
      "A rewritten resume line. Add only details the candidate stated in their answers. If tone_down, make the claim match what they showed. Empty string if the line is fine as is"
    ),
});

async function evaluate({ bulletText, jobTitle, turns }) {
  const transcript = turns
    .map((t, i) => `Q${i + 1}: ${t.question}\nA${i + 1}: ${t.answer || "(no answer)"}`)
    .join("\n\n");
  const remaining = MAX_TURNS - turns.length;

  const prompt = `You are a fair but sceptical interviewer for "${jobTitle}". The candidate is defending this resume line:

"${bulletText}"

<transcript>
${transcript}
</transcript>

Judge the latest answer. ${remaining > 0 ? `You may ask ${remaining} more follow-up question(s) if it would help.` : "This was the last question: set needsFollowUp to false."}
The rewrite may only use facts the candidate said in the transcript or that are already in the line.`;

  const out = await generateStructured({ schema: evaluationSchema, prompt, effort: "medium", maxTokens: 4000 });
  const done = !out.needsFollowUp || remaining <= 0 || !out.followUp;
  return { ...out, done, score: Math.max(0, Math.min(100, Math.round(out.score))) };
}

module.exports = { openingQuestion, evaluate, MAX_TURNS };
