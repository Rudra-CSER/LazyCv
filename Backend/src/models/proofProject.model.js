const mongoose = require("mongoose");

/**
 * Feature 4: a weekend-sized project that would prove a missing skill,
 * checked against the user's public GitHub repo once they build it.
 */
const proofProjectSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "Users", required: true, index: true },
    report: { type: mongoose.Schema.Types.ObjectId, ref: "InterViewReport", required: true, index: true },
    skill: { type: String, required: true },
    title: { type: String, required: true },
    summary: { type: String, default: "" },
    scope: [String],
    acceptance: [String],
    resumeLine: { type: String, default: "" },
    estimatedHours: { type: Number, default: null },
    repoUrl: { type: String, default: "" },
    check: {
      passed: { type: Boolean, default: null },
      met: [String],
      unmet: [String],
      notes: { type: String, default: "" },
      checkedAt: Date,
    },
    addedToResume: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ProofProject", proofProjectSchema);
