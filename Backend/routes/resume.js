import express from "express";
import Resume from "../models/Resume.js";

const router = express.Router();

// Save resume
router.post("/save", async (req, res) => {
    try {
        const resume = new Resume(req.body);
        await resume.save();
        res.status(201).json(resume);
    } catch (err) {
        res.status(500).json({ error: "Failed to save resume" });
    }
});

// Get resume by userId
router.get("/:userId", async (req, res) => {
    try {
        const resume = await Resume.findOne({ userId: req.params.userId });
        if (!resume) return res.status(404).json({ error: "Resume not found" });
        res.json(resume);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch resume" });
    }
});

export default router;
