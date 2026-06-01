import Quiz from "../models/Quiz.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getProgress = asyncHandler(async (req, res) => {
  const quizzes = await Quiz.find({ user: req.user._id, completedAt: { $exists: true } }).sort({ completedAt: -1 }).limit(20);
  res.json({ progress: req.user.progress, quizzes });
});

export const completeTopic = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $addToSet: { "progress.completedTopics": req.body.topic } },
    { new: true }
  );
  res.json({ progress: user.progress });
});
