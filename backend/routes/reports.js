const express = require("express");
const router = express.Router();
const Report = require("../models/Report");

// Add new report
router.post("/add", async (req, res) => {
  try {
    const { title, description, category, location, userId } = req.body;
    if (!title || !description || !category)
      return res.status(400).json({ error: "All fields are required" });

    const newReport = new Report({
      title,
      description,
      category,
      location,
      userId,
      status: "Pending",
    });

    await newReport.save();
    res.json({ message: "Report added successfully!" });
  } catch (err) {
    res.status(500).json({ error: "Failed to add report" });
  }
});

// Get all reports
router.get("/all", async (req, res) => {
  try {
    const reports = await Report.find().populate("userId", "name");
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: "Failed to load reports" });
  }
});

module.exports = router;
