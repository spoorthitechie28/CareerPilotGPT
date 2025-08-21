// File: routes/aptitude.js
import express from "express";
import AptitudeQuestion from "../models/AptitudeQuestion.js"; // ✅ Mongoose model
import { generateAptitudeQuestions } from "../utils/gemini.js"; // ✅ Gemini helper

const router = express.Router();

/**
 * @route   GET /api/aptitude
 * @desc    Fetch all aptitude questions from DB
 */
router.get("/", async (req, res) => {
  try {
    const questions = await AptitudeQuestion.find();
    res.json(questions);
  } catch (err) {
    console.error("❌ Fetch error:", err.message);
    res.status(500).json({ error: "Server error fetching questions" });
  }
});

/**
 * @route   POST /api/aptitude/generate
 * @desc    Generate aptitude questions using Gemini API and save to DB
 * @body    { topic: String, count: Number }
 */
router.post("/generate", async (req, res) => {
  const { topic, count = 5 } = req.body;

  if (!topic) {
    return res.status(400).json({ error: "Topic is required" });
  }

  try {
    // ✅ Get questions from Gemini
    const rawResponse = await generateAptitudeQuestions(topic, count);

    // ✅ Parse response (Gemini gives JSON text)
    let parsedQuestions;
    try {
      parsedQuestions = JSON.parse(rawResponse);
    } catch (parseErr) {
      console.error("❌ JSON parse error:", parseErr.message);
      return res
        .status(500)
        .json({ error: "Failed to parse Gemini response" });
    }

    // ✅ Save into MongoDB
    const savedQuestions = await AptitudeQuestion.insertMany(parsedQuestions);

    res.json({
      message: `✅ ${savedQuestions.length} questions generated & saved`,
      questions: savedQuestions,
    });
  } catch (err) {
    console.error("❌ Gemini generate error:", err.message);
    res.status(500).json({ error: "Failed to generate questions" });
  }
});

export default router;
