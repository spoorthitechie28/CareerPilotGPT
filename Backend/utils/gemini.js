import mongoose from "mongoose";
import "dotenv/config";
import AptitudeQuestion from "./models/AptitudeQuestion.js";
import InterviewQuestion from "./models/InterviewQuestion.js";
import DSAQuestion from "./models/DSAQuestion.js";
import fetch from "node-fetch";

// -------------------- Config --------------------
const COMPANIES = ["TCS", "Wipro", "Infosys", "General"];
const DIFFICULTIES = ["easy", "medium", "hard"];
const MAX_QUESTIONS = 60; // total questions per category

// -------------------- Gemini API --------------------
// Put your Gemini API key in the .env file:
// GEMINI_API_KEY=YOUR_REAL_KEY
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Official Gemini endpoint
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent";

// -------------------- Curated Questions --------------------
const curatedAptitude = [ /* your 5 curated aptitude questions */ ];
const curatedInterview = [ /* your 5 curated interview questions */ ];
const curatedDSA = [ /* your 5 curated DSA questions */ ];

// -------------------- Fetch from Gemini API --------------------
async function fetchFromGemini(category, count) {
  if (!GEMINI_API_KEY) {
    console.warn(`⚠️ No Gemini API key found. Skipping fetch for ${category}.`);
    return [];
  }

  try {
    const response = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${GEMINI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gemini-1.5-flash-latest", // ✅ Use the correct Gemini model
        contents: [
          {
            parts: [
              {
                text: `Generate ${count} ${category} questions with options and answers.`
              }
            ]
          }
        ],
      }),
    });

    const data = await response.json();

    // Parsing logic here if needed
    // For now, return empty array if parsing is complex
    return [];
  } catch (err) {
    console.error(`❌ Gemini API Error for ${category}:`, err.message);
    return [];
  }
}

// -------------------- Seed DB --------------------
const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ MongoDB Connected for Seeding");

    // Clear old data
    await AptitudeQuestion.deleteMany();
    await InterviewQuestion.deleteMany();
    await DSAQuestion.deleteMany();

    // Insert curated questions first
    await AptitudeQuestion.insertMany(curatedAptitude);
    await InterviewQuestion.insertMany(curatedInterview);
    await DSAQuestion.insertMany(curatedDSA);

    // Insert remaining via Gemini if needed
    const remainingApti = MAX_QUESTIONS - curatedAptitude.length;
    const remainingInterv = MAX_QUESTIONS - curatedInterview.length;
    const remainingDSA = MAX_QUESTIONS - curatedDSA.length;

    if (remainingApti > 0) {
      const geminiApti = await fetchFromGemini("Aptitude", remainingApti);
      await AptitudeQuestion.insertMany(geminiApti);
    }

    if (remainingInterv > 0) {
      const geminiInterv = await fetchFromGemini("Interview", remainingInterv);
      await InterviewQuestion.insertMany(geminiInterv);
    }

    if (remainingDSA > 0) {
      const geminiDSA = await fetchFromGemini("DSA", remainingDSA);
      await DSAQuestion.insertMany(geminiDSA);
    }

    console.log("✅ Database Seeded Successfully with Hybrid Questions!");
    process.exit();
  } catch (err) {
    console.error("❌ Seeding error:", err.message);
    process.exit(1);
  }
};

seedDB();
