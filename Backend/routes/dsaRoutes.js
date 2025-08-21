import express from "express";
import DSAQuestion from "../models/DSAQuestion.js";
import fetch from "node-fetch"; // Or axios

const router = express.Router();

// ---------- Hybrid Fetch Function ----------
async function fetchFromGemini(count, difficulty, section) {
  try {
    // Replace with your actual Gemini API URL & key
    const response = await fetch("https://api.gemini.example.com/dsa-questions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GEMINI_API_KEY}`,
      },
      body: JSON.stringify({ count, difficulty, section }),
    });

    const data = await response.json();
    return data.questions || [];
  } catch (err) {
    console.error("❌ Gemini fetch error:", err.message);
    return [];
  }
}

// ---------- GET DSA Questions (Hybrid) ----------
router.get("/", async (req, res) => {
  try {
    const count = parseInt(req.query.count) || 5;
    const difficulty = req.query.difficulty || "medium";
    const section = req.query.section; // optional

    // Step 1: Build query for local DB
    let query = { difficulty };
    if (section) query.section = section;

    const localQuestions = await DSAQuestion.find(query).limit(count);

    if (localQuestions.length >= count) return res.json(localQuestions);

    // Step 2: Fetch remaining from Gemini API
    const remaining = count - localQuestions.length;
    const geminiQuestions = await fetchFromGemini(remaining, difficulty, section);

    // Step 3: Merge and return
    const combined = [...localQuestions, ...geminiQuestions];
    res.json(combined);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- GET DSA Questions by Section ----------
router.get("/section/:section", async (req, res) => {
  try {
    const questions = await DSAQuestion.find({ section: req.params.section });
    res.json(questions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- GET DSA Questions by Difficulty ----------
router.get("/difficulty/:difficulty", async (req, res) => {
  try {
    const questions = await DSAQuestion.find({ difficulty: req.params.difficulty });
    res.json(questions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- POST a new DSA question ----------
router.post("/", async (req, res) => {
  try {
    const question = new DSAQuestion(req.body);
    await question.save();
    res.status(201).json(question);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
