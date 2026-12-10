const mongoose = require("mongoose");

/**
 * Feature 7: a real STAR story from the user's own experience.
 * Saved once and reused by every report's behavioral answers.
 */
const storySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "Users", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    situation: { type: String, default: "", maxlength: 2000 },
    task: { type: String, default: "", maxlength: 2000 },
    action: { type: String, default: "", maxlength: 3000 },
    result: { type: String, default: "", maxlength: 2000 },
    skills: [{ type: String, trim: true }],
    source: { type: String, enum: ["resume", "chat", "manual"], default: "manual" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Story", storySchema);
