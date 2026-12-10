/**
 * llm.service.js
 *
 * The one place LazyCv talks to an AI model. Every feature calls
 * `generateStructured()` with a Zod schema and gets back a parsed object.
 *
 * Provider: Anthropic (Claude). Default model: Claude Haiku 5.5, the smallest
 * and cheapest current Claude model. Override with ANTHROPIC_MODEL.
 *
 * The API key is read from ANTHROPIC_API_KEY. Nothing is hard-coded.
 */
const Anthropic = require("@anthropic-ai/sdk").default;
const { zodOutputFormat } = require("@anthropic-ai/sdk/helpers/zod");

const DEFAULT_MODEL = "claude-haiku-5-5";

let client = null;

/** Thrown when the AI is not configured, so controllers can answer with 503. */
class AiNotConfiguredError extends Error {
  constructor() {
    super("ANTHROPIC_API_KEY is not set. Add it to Backend/.env to enable AI features.");
    this.name = "AiNotConfiguredError";
    this.status = 503;
  }
}

/** Thrown when the model declines or its answer can't be parsed. */
class AiResponseError extends Error {
  constructor(message) {
    super(message);
    this.name = "AiResponseError";
    this.status = 502;
  }
}

function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) throw new AiNotConfiguredError();
  if (!client) {
    client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
      timeout: 120 * 1000, // ms
      maxRetries: 2,
    });
  }
  return client;
}

function getModel() {
  return process.env.ANTHROPIC_MODEL || DEFAULT_MODEL;
}

function isAiConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

const BASE_SYSTEM =
  "You are LazyCv, an honest career coach for students and early-career engineers. " +
  "You never invent experience, skills, numbers or employers that are not in the candidate's own material. " +
  "When something is missing, say so plainly instead of guessing.";

/**
 * Ask Claude for a JSON answer that matches `schema`.
 *
 * @param {object}   opts
 * @param {import('zod').ZodTypeAny} opts.schema  Zod schema of the answer
 * @param {string}   opts.prompt                 the user message
 * @param {string}  [opts.system]                extra system instructions
 * @param {number}  [opts.maxTokens=16000]       output cap (includes thinking)
 * @param {"low"|"medium"|"high"} [opts.effort="medium"]
 * @returns {Promise<any>} the parsed object
 */
async function generateStructured({ schema, prompt, system, maxTokens = 16000, effort = "medium" }) {
  const anthropic = getClient();

  const response = await anthropic.messages.parse({
    model: getModel(),
    max_tokens: maxTokens,
    system: system ? `${BASE_SYSTEM}\n\n${system}` : BASE_SYSTEM,
    messages: [{ role: "user", content: prompt }],
    output_config: {
      effort,
      format: zodOutputFormat(schema),
    },
  });

  if (response.stop_reason === "refusal") {
    throw new AiResponseError("The AI declined this request.");
  }
  if (response.stop_reason === "max_tokens") {
    throw new AiResponseError("The AI answer was cut off. Try a shorter job description or resume.");
  }
  if (!response.parsed_output) {
    throw new AiResponseError("The AI answer could not be read.");
  }
  return response.parsed_output;
}

module.exports = {
  generateStructured,
  isAiConfigured,
  getModel,
  AiNotConfiguredError,
  AiResponseError,
  DEFAULT_MODEL,
};
