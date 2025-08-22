// FILE: seed.js (FINAL PRODUCTION VERSION w/ CHUNKING)

import mongoose from "mongoose";
import "dotenv/config";
import AptitudeQuestion from "./models/AptitudeQuestion.js";
import InterviewQuestion from "./models/InterviewQuestion.js";
import DSAQuestion from "./models/DSAQuestion.js";
import fetch from "node-fetch";

const MAX_QUESTIONS = 60;
const CHUNK_SIZE = 15; // Ask for 15 questions at a time

const curatedAptitude = [{ question: "If the average of 4 numbers is 20, what is their sum?", options: { A: "60", B: "80", C: "40", D: "100" }, answer: "B", difficulty: "easy", company: "TCS", section: "quantitative" }];
const curatedInterview = [{ question: "What is polymorphism in OOP?", answer: "Polymorphism is the ability of an object to take many forms.", difficulty: "medium", company: "TCS", type: "technical" }];
const curatedDSA = [{ question: "Reverse a linked list.", description: "Given the head of a singly linked list, reverse it.", sampleInput: "1 -> 2 -> 3 -> null", sampleOutput: "3 -> 2 -> 1 -> null", solutionCode: `function reverse...`, difficulty: "hard", company: "TCS", section: "Linked List" }];

const prompts = {
    Aptitude: `Generate [COUNT] unique Aptitude questions. IMPORTANT: The output must ONLY be a raw JSON array. Do not include comments or any other text. Each object must have fields: "question", "options" (object with "A","B","C","D"), "answer", "difficulty", "company", "section". Example: {"question": "A train running at 60 km/hr crosses a pole in 9 seconds. What is the length of the train?","options": {"A": "120 metres","B": "180 metres","C": "324 metres","D": "150 metres"},"answer": "D","difficulty": "medium","company": "Wipro","section": "quantitative"}`,
    Interview: `Generate [COUNT] unique Interview questions. IMPORTANT: The output must ONLY be a raw JSON array. Do not include comments or any other text. Each object must have fields: "question", "answer", "difficulty", "company", "type" (either "technical" or "hr"). Example: {"question": "Explain SQL vs NoSQL databases.","answer": "SQL databases are relational with a predefined schema. NoSQL databases are non-relational with dynamic schemas.","difficulty": "medium","company": "General","type": "technical"}`,
    DSA: `Generate [COUNT] unique Data Structures and Algorithms (DSA) questions. IMPORTANT: The output must ONLY be a raw JSON array. Do not include comments or any other text. Each object must have fields: "question", "description", "sampleInput", "sampleOutput", "solutionCode", "difficulty", "company", "section". Example: {"question": "Validate Binary Search Tree","description": "Given the root of a binary tree, determine if it is a valid BST.","sampleInput": "root = [5,1,4,null,null,3,6]","sampleOutput": "false","solutionCode": "function isValidBST(root) { function v(n, l, h) { if (!n) return true; if ((l !== null && n.val <= l) || (h !== null && n.val >= h)) return false; return v(n.right, n.val, h) && v(n.left, l, n.val); } return v(root, null, null); }","difficulty": "medium","company": "Amazon","section": "Tree"}`
};

async function fetchFromGemini(category, count) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return [];
    const promptText = prompts[category].replace('[COUNT]', count);
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: promptText }] }] })
        });
        if (!response.ok) {
            console.error(`Gemini API error for ${category}: ${response.statusText}`, await response.text());
            return [];
        }
        const data = await response.json();
        let rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) return [];
        try {
            const cleanedText = rawText.replace(/\/\/.*/g, '');
            const startIndex = cleanedText.indexOf('[');
            const endIndex = cleanedText.lastIndexOf(']');
            if (startIndex === -1 || endIndex === -1) return [];
            const jsonString = cleanedText.substring(startIndex, endIndex + 1);
            return JSON.parse(jsonString);
        } catch (e) {
            console.error(`⚠️ Failed to parse Gemini output for ${category} chunk. ${e.message}`);
            return [];
        }
    } catch (err) {
        console.error(`❌ Network or other error for ${category}:`, err.message);
        return [];
    }
}

const seedDB = async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ MongoDB Connected");

    if ((await AptitudeQuestion.countDocuments()) === 0) await AptitudeQuestion.insertMany(curatedAptitude);
    if ((await InterviewQuestion.countDocuments()) === 0) await InterviewQuestion.insertMany(curatedInterview);
    if ((await DSAQuestion.countDocuments()) === 0) await DSAQuestion.insertMany(curatedDSA);
    console.log("✅ Curated questions seeded");

    const categories = [{ model: AptitudeQuestion, name: "Aptitude" }, { model: InterviewQuestion, name: "Interview" }, { model: DSAQuestion, name: "DSA" }];

    for (const cat of categories) {
        let currentCount = await cat.model.countDocuments();
        const existingQuestions = await cat.model.find({}, { question: 1 }).lean();
        const existingTexts = new Set(existingQuestions.map((q) => q.question));

        while (currentCount < MAX_QUESTIONS) {
            const remaining = MAX_QUESTIONS - currentCount;
            const fetchCount = Math.min(remaining, CHUNK_SIZE);
            
            console.log(`🌀 [${cat.name}] DB has ${currentCount}/${MAX_QUESTIONS}. Fetching a chunk of ${fetchCount}...`);
            const fetched = await fetchFromGemini(cat.name, fetchCount);
            
            if (fetched && fetched.length > 0) {
                const uniqueFetched = fetched.filter((q) => q.question && !existingTexts.has(q.question));
                
                if (uniqueFetched.length > 0) {
                    const result = await cat.model.insertMany(uniqueFetched, { ordered: false });
                    console.log(`✅ [${cat.name}] Mongoose reported ${result.length} new questions inserted.`);
                    // Add new questions to our set to avoid re-fetching duplicates in the next chunk
                    result.forEach(q => existingTexts.add(q.question));
                } else {
                    console.log(`⚠️ [${cat.name}] Fetched chunk contained only duplicate questions.`);
                }
            } else {
                console.log(`⚠️ [${cat.name}] Received no valid questions from API in this chunk.`);
                // Break the loop if the API consistently fails for a category
                break; 
            }
            currentCount = await cat.model.countDocuments();
        }
        console.log(`✅ Category ${cat.name} is now fully seeded.`);
    }
};

seedDB()
    .then(() => {
        console.log("✅ Database has been successfully seeded. Disconnecting.");
    })
    .catch((err) => {
        console.error("❌ An error occurred during the seeding process:", err);
    })
    .finally(() => {
        mongoose.disconnect();
    });