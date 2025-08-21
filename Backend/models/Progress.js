import mongoose from "mongoose";

const ProgressSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    subject: { type: String, required: true }, // DSA, Aptitude, OS, etc
    completed: { type: Number, default: 0 },
    total: { type: Number, required: true }
}, { timestamps: true });

export default mongoose.model("Progress", ProgressSchema);
