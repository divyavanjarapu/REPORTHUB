const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    village: { type: String },
    street: { type: String },
    photo: { type: [String] },
    status: {
      type: String,
      enum: ["Pending", "Ongoing", "Solved"],
      default: "Pending",
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Report", reportSchema);
