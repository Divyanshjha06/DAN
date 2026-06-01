import mongoose from "mongoose";

const quizQuestionSchema = new mongoose.Schema(
  {
    question: String,
    options: [String],
    answer: String,
    explanation: String,
    selectedAnswer: String,
    isCorrect: Boolean
  },
  { _id: false }
);

const quizSchema = new mongoose.Schema(
  {
    topic: { type: String, required: true },
    questions: [quizQuestionSchema],
    score: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    durationMinutes: { type: Number, default: 10 },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    completedAt: Date
  },
  { timestamps: true }
);

export default mongoose.model("Quiz", quizSchema);
