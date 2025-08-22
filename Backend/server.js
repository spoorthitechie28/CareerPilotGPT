// server.js
import express from "express";
import "dotenv/config";
import cors from "cors";
import mongoose from "mongoose";

// Import route files
import chatRoutes from "./routes/chat.js";
import interviewRoutes from "./routes/InterviewQuestion.js";
import progressRoutes from "./routes/progress.js";
import resumeRoutes from "./routes/resume.js";
import aptitudeRoutes from "./routes/aptitude.js"; // ✅ Aptitude prep

const app = express();
const PORT = process.env.PORT || 8080;

// ----------------- Middleware -----------------
app.use(cors());
app.use(express.json());

// ----------------- Database Connection -----------------
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ MongoDB connected successfully");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1); // Exit process if DB connection fails
  }
};

// ----------------- Routes -----------------
app.use("/api/chat", chatRoutes);         // Chat + threads
app.use("/api/interview", interviewRoutes); // Interview Q&A
app.use("/api/progress", progressRoutes);   // User progress
app.use("/api/resume", resumeRoutes);       // Resume builder
app.use("/api/aptitude", aptitudeRoutes);   // Aptitude prep

// ----------------- Gemini Test Route -----------------
app.post("/test", async (req, res) => {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: req.body.message || "Say hi!" }] }],
        }),
      }
    );

    const data = await response.json();

    res.json({
      reply:
        data?.candidates?.[0]?.content?.parts?.[0]?.text ??
        "⚠️ Gemini returned no response",
    });
  } catch (e) {
    console.error("❌ Gemini API error:", e.message);
    res.status(500).json({ error: "Gemini API error" });
  }
});

// ----------------- Start Server -----------------
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  connectDB();
});
