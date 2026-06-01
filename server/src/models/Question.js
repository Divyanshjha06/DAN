import mongoose from "mongoose";

const mcqSchema = new mongoose.Schema(
  {
    question: String,
    options: [String],
    answer: String,
    explanation: String
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    syllabus: { type: mongoose.Schema.Types.ObjectId, ref: "Syllabus" },
    topic: { type: String, required: true, index: true },
    MCQs: [mcqSchema],
    subjectiveQuestions: [
      {
        question: String,
        modelAnswer: String
      }
    ],
    difficulty: { type: String, enum: ["beginner", "intermediate", "advanced"], default: "intermediate" }
  },
  { timestamps: true }
);

export default mongoose.model("Question", questionSchema);
