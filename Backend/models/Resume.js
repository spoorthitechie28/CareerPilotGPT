import mongoose from "mongoose";

const ResumeSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    name: String,
    email: String,
    education: String,
    skills: [String],
    projects: [String],
    experience: [String]
}, { timestamps: true });

export default mongoose.model("Resume", ResumeSchema);
