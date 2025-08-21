import mongoose from "mongoose";

const DSAQuestionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  description: { type: String },
  sampleInput: { type: String },
  sampleOutput: { type: String },
  solutionCode: { type: String },
  difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "medium" },
  company: { type: String, default: "General" },
  section: {
    type: String,
    enum: ["Array","Linked List","Stack","Queue","Tree","Graph","DP","Searching","Sorting","Recursion"],
    required: true,
  },
});

export default mongoose.model("DSAQuestion", DSAQuestionSchema);
