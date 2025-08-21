import mongoose from "mongoose";

const InterviewQuestionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
  difficulty: {
    type: String,
    enum: ["easy", "medium", "hard"],
    default: "medium",
  },
  company: { type: String, default: "General" },
  type: {
    type: String,
    enum: ["technical", "hr", "dsa"], // ✅ changed coding → dsa
    required: true,
  },
});

export default mongoose.model("InterviewQuestion", InterviewQuestionSchema);
