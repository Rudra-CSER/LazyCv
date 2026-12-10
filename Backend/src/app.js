/* Require all the dependencies here */
const express = require("express");
const dotenv = require("dotenv");
dotenv.config();
const connectDB = require("./config/dataBase");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const multer = require("multer");

const authRouter = require("./routes/auth.routes");
const interviewRouter = require("./routes/interview.routes");
const storyRouter = require("./routes/story.routes");
const { isAiConfigured, getModel } = require("./services/llm.service");

const app = express();

/*
 * CORS: set CLIENT_ORIGINS to a comma-separated list (for example
 * "http://localhost:5173,https://lazycv.example.com") to only allow your own frontend.
 * Left unset, every origin is allowed, as before.
 */
const allowedOrigins = (process.env.CLIENT_ORIGINS || "")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean)
  // A bare host name (as Render's blueprint passes it) means its https origin.
  .map((o) => (/^https?:\/\//.test(o) ? o : `https://${o}`));
if (!allowedOrigins.length) {
  console.warn("CLIENT_ORIGINS is not set, so the API accepts requests from any origin.");
}
const corsOptions = {
  origin: (origin, cb) => {
    if (!origin || !allowedOrigins.length || allowedOrigins.includes(origin)) return cb(null, true);
    return cb(null, false);
  },
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
};

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));

if (!isAiConfigured()) {
  console.warn("ANTHROPIC_API_KEY is not set. AI features will answer 503 until it is.");
} else {
  console.log(`AI model: ${getModel()}`);
}

/* Routes */
app.get("/api/health", (req, res) => res.json({ ok: true, ai: isAiConfigured() }));
app.use("/api/auth", authRouter);
connectDB();
app.use("/api/interview", interviewRouter);
app.use("/api/stories", storyRouter);

// Friendly upload and body errors
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Your resume PDF must be 3 MB or smaller"
        : err.field === "Only PDF files are allowed"
          ? "Your resume must be a PDF"
          : err.message;
    return res.status(400).json({ message, code: err.code });
  }
  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "The request body isn't valid JSON" });
  }
  if (err && err.type === "entity.too.large") {
    return res.status(413).json({ message: "The request is too large" });
  }
  return next(err);
});

// Generic catch-all error handler, must be last
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error" });
});

module.exports = app;
