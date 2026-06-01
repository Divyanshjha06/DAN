import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    syllabus: { type: mongoose.Schema.Types.ObjectId, ref: "Syllabus" },
    topic: { type: String, required: true, index: true },
    chapter: { type: String, default: "General" },
    generatedNotes: { type: String, required: true },
    summary: { type: String, default: "" },
    formulas: [{ type: String }],
    flashcards: [
      {
        front: String,
        back: String
      }
    ],
    videos: [
      {
        title: String,
        url: String,
        thumbnail: String,
        channel: String,
        duration: String
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model("Note", noteSchema);
