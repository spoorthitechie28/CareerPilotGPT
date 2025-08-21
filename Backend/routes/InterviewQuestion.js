// File: routes/interview.js
import express from "express";
import InterviewQuestion from "../models/InterviewQuestion.js";
import { generateInterviewQuestions } from "../utils/gemini.js";

const router = express.Router();

/**
 * @route   GET /api/interview
 * @desc    Fetch all interview questions from DB
 */
router.get("/", async (req, res) => {
  try {
    const questions = await InterviewQuestion.find();
    res.json(questions);
  } catch (err) {
    console.error("❌ Fetch error:", err.message);
    res.status(500).json({ error: "Server error fetching interview questions" });
  }
});

/**
 * @route   POST /api/interview/manual
 * @desc    Add interview questions manually
 * @body    [{ question, answer, type }]
 */
router.post("/manual", async (req, res) => {
  try {
    const questions = req.body;

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ error: "Questions array required" });
    }

    const savedQuestions = await InterviewQuestion.insertMany(questions);
    res.json({
      message: `✅ ${savedQuestions.length} manual interview questions added`,
      questions: savedQuestions,
    });
  } catch (err) {
    console.error("❌ Manual insert error:", err.message);
    res.status(500).json({ error: "Failed to add interview questions manually" });
  }
});

/**
 * @route   POST /api/interview/generate
 * @desc    Generate interview questions using Gemini API and save to DB
 * @body    { topic: String, count: Number, type: String }
 */
router.post("/generate", async (req, res) => {
  const { topic, count = 5, type = "technical" } = req.body;

  if (!topic) {
    return res.status(400).json({ error: "Topic is required" });
  }

  try {
    // ✅ Get questions from Gemini
    const rawResponse = await generateInterviewQuestions(topic, count, type);

    // ✅ Parse response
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
    const savedQuestions = await InterviewQuestion.insertMany(parsedQuestions);

    res.json({
      message: `✅ ${savedQuestions.length} AI-generated interview questions added`,
      questions: savedQuestions,
    });
  } catch (err) {
    console.error("❌ Gemini generate error:", err.message);
    res.status(500).json({ error: "Failed to generate interview questions" });
  }
});

export default router;
