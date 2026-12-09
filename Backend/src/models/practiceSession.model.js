const mongoose = require("mongoose");

/**
 * Feature 1: "Defend your CV". One mock-interview thread about one bullet of
 * the tailored resume. The AI asks, the user answers, up to two follow-ups,
 * then the bullet gets a defensibility score and a suggested rewrite.
 */
const turnSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, default: "" },
    feedback: { type: String, default: "" },
  },
  { _id: false }
);

const practiceSessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "Users", required: true, index: true },
    report: { type: mongoose.Schema.Types.ObjectId, ref: "InterViewReport", required: true, index: true },
    bulletId: { type: String, required: true },
    bulletText: { type: String, required: true },
    turns: [turnSchema],
    status: { type: String, enum: ["active", "done"], default: "active" },
    score: { type: Number, min: 0, max: 100, default: null },
    verdict: { type: String, enum: ["strong", "needs_detail", "tone_down", null], default: null },
    summary: { type: String, default: "" },
    revisedBullet: { type: String, default: "" },
    applied: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PracticeSession", practiceSessionSchema);
