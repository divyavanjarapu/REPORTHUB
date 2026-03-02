const express = require("express");
const router = express.Router();
const Report = require("../models/Report");

// Update report status (Admin only)
router.post("/update-status", async (req, res) => {
  try {
    const { id, status } = req.body;
    const updated = await Report.findByIdAndUpdate(id, { status });
    if (!updated) return res.status(404).json({ error: "Report not found" });
    res.json({ message: "Status updated successfully!" });
  } catch (err) {
    res.status(500).json({ error: "Failed to update status" });
  }
});

module.exports = router;
