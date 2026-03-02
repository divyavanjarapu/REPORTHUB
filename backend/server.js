const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads"))); // serve uploaded images

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// ===== MongoDB connection =====
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/reporthub")
  .then(() => {
    console.log("✅ MongoDB connected successfully");
    console.log("📦 Using DB:", mongoose.connection.name);
  })
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ===== Import Models =====
const Report = require("./models/Report");
const User = require("./models/User");

// ===== Multer setup for photo upload =====
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "uploads")),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit per file
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  },
});

// ===== Auth routes =====
const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

// ===== Report routes =====

// ✅ Create a new report
app.post("/api/reports", upload.array("photo", 10), async (req, res) => {
  try {
    const { title, description, category, village, street, userId } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Optional: validate userId
    if (userId) {
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ message: "User not found" });
    }

    const newReport = new Report({
      title,
      description,
      category,
      village,
      street,
      photo: req.files ? req.files.map(file => file.filename) : [],
      userId: userId || null,
    });

    await newReport.save();
    console.log("📝 Report saved:", newReport.title);
    res.status(201).json({ message: "Report created successfully", report: newReport });
  } catch (err) {
    console.error("❌ Error creating report:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Get all reports (with user info)
app.get("/api/reports", async (req, res) => {
  try {
    const reports = await Report.find()
      .populate("userId", "name email role")
      .sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    console.error("❌ Error fetching reports:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Update report status (Admin only)
app.put("/api/reports/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Pending", "Ongoing", "Solved"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const updated = await Report.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!updated) return res.status(404).json({ message: "Report not found" });

    res.json({ message: "Status updated successfully", report: updated });
  } catch (err) {
    console.error("❌ Error updating status:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ===== Start server =====
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
