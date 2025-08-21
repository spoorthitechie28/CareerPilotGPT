import mongoose from "mongoose";

const AptitudeQuestionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: {
    A: { type: String, required: true },
    B: { type: String, required: true },
    C: { type: String, required: true },
    D: { type: String, required: true },
  },
  answer: { type: String, required: true },
  difficulty: {
    type: String,
    enum: ["easy", "medium", "hard"],
    default: "medium",
  },
  company: { type: String, default: "General" },
  section: {
    type: String,
    enum: ["quantitative", "logical", "verbal"],
    required: true,
  },
});

export default mongoose.model("AptitudeQuestion", AptitudeQuestionSchema);
