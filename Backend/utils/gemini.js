// File: utils/gemini.js

import "dotenv/config";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize the Google AI client with your API key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const getGeminiAPIResponse = async (message) => {
  try {
    // Specify the model to use
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });

    // Send the user's message to the model
    const result = await model.generateContent(message);
    const response = await result.response;

    // Return the model's response text
    const text = response.text();
    return text;

  } catch (err) {
    console.error("Error calling Gemini API:", err);
    // Return null or an error message so the rest of the app knows it failed
    return null; 
  }
};

export default getGeminiAPIResponse;