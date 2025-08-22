// File: utils/gemini.js
import "dotenv/config";
import { GoogleGenerativeAI } from "@google/generative-ai";

// ✅ Initialize Gemini client with API key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ---------------- Gemini Wrapper ----------------
const getGeminiAPIResponse = async (message, options = {}) => {
  try {
    // ✅ Choose model (default: flash for fast responses)
    const model = genAI.getGenerativeModel({
      model: options.model || "gemini-1.5-flash-latest",
    });

    // ✅ Format prompt
    const input =
      typeof message === "string"
        ? [{ text: message }]
        : message; // allow structured content too

    // ✅ Generate content
    const result = await model.generateContent({
      contents: [{ role: "user", parts: input }],
      generationConfig: {
        temperature: options.temperature ?? 0.7, // randomness
        maxOutputTokens: options.maxTokens ?? 500, // limit tokens
      },
    });

    // ✅ Extract text
    const response = result?.response?.text?.() || null;
    return response;
  } catch (err) {
    console.error("❌ Error calling Gemini API:", err.message);
    return null; // fallback
  }
};

// ---------------- Specialized Helpers ----------------

// Generate aptitude questions dynamically
export const generateAptitudeQuestions = async (topic, count = 5) => {
  const prompt = `
Generate ${count} multiple-choice aptitude questions on the topic "${topic}".
Each question should have:
1. The question text
2. Four options (A, B, C, D)
3. The correct answer
4. A short explanation.
Format as JSON array with keys: question, options, answer, explanation.
  `;
  return await getGeminiAPIResponse(prompt, { maxTokens: 800 });
};

// Generate interview-style theory + coding questions
export const generateInterviewQuestions = async (subject, count = 5) => {
  const prompt = `
Generate ${count} interview questions for subject "${subject}".
Include a mix of theory and coding questions where applicable.
Format as JSON array with keys: question, answer.
  `;
  return await getGeminiAPIResponse(prompt, { maxTokens: 1000 });
};

// ---------------- Export ----------------
export default getGeminiAPIResponse;
