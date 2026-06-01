import mongoose from "mongoose";

const topicSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    chapter: { type: String, default: "General" },
    description: { type: String, default: "" },
    order: { type: Number, default: 0 },
    difficulty: { type: String, enum: ["beginner", "intermediate", "advanced"], default: "intermediate" }
  },
  { _id: false }
);

const syllabusSchema = new mongoose.Schema(
  {
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    fileName: { type: String, required: true },
    originalName: { type: String, required: true },
    filePath: { type: String, required: true },
    rawText: { type: String, default: "" },
    extractedTopics: [topicSchema],
    uploadDate: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export default mongoose.model("Syllabus", syllabusSchema);
