import express from "express";
import Progress from "../models/Progress.js";

const router = express.Router();

// Update progress
router.post("/update", async (req, res) => {
    try {
        const { userId, subject, completed, total } = req.body;
        let progress = await Progress.findOne({ userId, subject });

        if (!progress) {
            progress = new Progress({ userId, subject, completed, total });
        } else {
            progress.completed = completed;
            progress.total = total;
        }
        await progress.save();
        res.json(progress);
    } catch (err) {
        res.status(500).json({ error: "Failed to update progress" });
    }
});

export default router;
