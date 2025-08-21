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

// -------------------- Curated Questions --------------------
// Aptitude (5 sample real questions)
const curatedAptitude = [
  {
    question: "If the average of 4 numbers is 20, what is their sum?",
    options: { A: "60", B: "80", C: "40", D: "100" },
    answer: "B",
    difficulty: "easy",
    company: "TCS",
    section: "quantitative",
  },
  {
    question: "A train covers 120 km in 2 hours. What is its speed?",
    options: { A: "60 km/hr", B: "40 km/hr", C: "80 km/hr", D: "50 km/hr" },
    answer: "A",
    difficulty: "easy",
    company: "Wipro",
    section: "quantitative",
  },
  {
    question: "Find the odd one out: Dog, Cat, Lion, Car",
    options: { A: "Dog", B: "Cat", C: "Lion", D: "Car" },
    answer: "D",
    difficulty: "easy",
    company: "Wipro",
    section: "logical",
  },
  {
    question: "Choose the correct synonym of 'Abundant'",
    options: { A: "Scarce", B: "Plentiful", C: "Rare", D: "Empty" },
    answer: "B",
    difficulty: "medium",
    company: "General",
    section: "verbal",
  },
  {
    question: "A shopkeeper sells an article at 20% profit. Cost price is ₹500. Find selling price.",
    options: { A: "₹600", B: "₹550", C: "₹520", D: "₹580" },
    answer: "A",
    difficulty: "medium",
    company: "TCS",
    section: "quantitative",
  },
];

// Interview (5 sample real questions)
const curatedInterview = [
  {
    question: "What is polymorphism in OOP?",
    answer: "Polymorphism is the ability of an object to take many forms.",
    difficulty: "medium",
    company: "TCS",
    type: "technical",
  },
  {
    question: "Tell me about yourself.",
    answer: "I am a dedicated developer with a passion for problem-solving.",
    difficulty: "easy",
    company: "Wipro",
    type: "hr",
  },
  {
    question: "Why do you want to work here?",
    answer: "I admire your company's innovation and values, and I want to contribute with my skills.",
    difficulty: "medium",
    company: "Infosys",
    type: "hr",
  },
  {
    question: "Explain encapsulation in OOP.",
    answer: "Encapsulation is the bundling of data and methods that operate on the data within a class.",
    difficulty: "medium",
    company: "General",
    type: "technical",
  },
  {
    question: "What is inheritance in OOP?",
    answer: "Inheritance is a mechanism where one class acquires the properties and behaviors of another class.",
    difficulty: "medium",
    company: "TCS",
    type: "technical",
  },
];

// DSA (5 sample real questions)
const curatedDSA = [
  {
    question: "Reverse a linked list.",
    description: "Given the head of a singly linked list, reverse it.",
    sampleInput: "1 -> 2 -> 3 -> null",
    sampleOutput: "3 -> 2 -> 1 -> null",
    solutionCode: `function reverseLinkedList(head){ let prev=null,current=head; while(current){ let next=current.next; current.next=prev; prev=current; current=next; } return prev; }`,
    difficulty: "hard",
    company: "TCS",
    section: "Linked List",
  },
  {
    question: "Find the maximum element in an array.",
    description: "Return the largest element from a given array.",
    sampleInput: "[1, 5, 3, 9, 2]",
    sampleOutput: "9",
    solutionCode: `function findMax(arr){ return Math.max(...arr); }`,
    difficulty: "easy",
    company: "General",
    section: "Array",
  },
  {
    question: "Binary Search in a sorted array.",
    description: "Find the index of a target using binary search.",
    sampleInput: "[1,3,5,7,9], target=5",
    sampleOutput: "2",
    solutionCode: `function binarySearch(arr,target){ let l=0,r=arr.length-1; while(l<=r){ let m=Math.floor((l+r)/2); if(arr[m]===target) return m; else if(arr[m]<target) l=m+1; else r=m-1; } return -1; }`,
    difficulty: "medium",
    company: "Infosys",
    section: "Searching",
  },
  {
    question: "Check balanced parentheses using stack.",
    description: "Return true if parentheses in expression are balanced.",
    sampleInput: "({[]})",
    sampleOutput: "true",
    solutionCode: `function isBalanced(s){ const stack=[]; const map={'(':')','{':'}','[':']'}; for(let c of s){ if(map[c]) stack.push(c); else if(c!==map[stack.pop()]) return false;} return stack.length===0; }`,
    difficulty: "medium",
    company: "Wipro",
    section: "Stack",
  },
  {
    question: "Find factorial using recursion.",
    description: "Compute factorial of n recursively.",
    sampleInput: "5",
    sampleOutput: "120",
    solutionCode: `function factorial(n){ if(n<=1) return 1; return n*factorial(n-1); }`,
    difficulty: "easy",
    company: "General",
    section: "Recursion",
  },
];

// -------------------- Fetch from Gemini API if more needed --------------------
async function fetchFromGemini(category, count) {
  try {
    const response = await fetch("https://api.gemini.example.com/questions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GEMINI_API_KEY}`,
      },
      body: JSON.stringify({ count, category }),
    });
    const data = await response.json();
    return data.questions || [];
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
