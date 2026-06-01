import Quiz from "../models/Quiz.js";
import Syllabus from "../models/Syllabus.js";
import User from "../models/User.js";
import { generateQuiz as generateQuizAi } from "../ai/ai.service.js";
import { retrieveContext } from "../services/chroma.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createQuiz = asyncHandler(async (req, res) => {
  const { topic, difficulty = "intermediate", count = 8 } = req.body;
  const syllabus = await Syllabus.findOne({ uploadedBy: req.user._id }).sort({ createdAt: -1 });
  const extractedTopic = syllabus?.extractedTopics?.find((item) => item.title === topic || topic.includes(item.title) || item.title.includes(topic));
  const topicContext = [extractedTopic?.chapter, extractedTopic?.title, extractedTopic?.description].filter(Boolean).join("\n");
  const context =
    (await retrieveContext(topic, req.user._id)) ||
    [topicContext, syllabus?.rawText?.slice(0, 2500)].filter(Boolean).join("\n\n");
  const generated = await generateQuizAi({ topic, difficulty, count, context });
  const questions = generated.questions || [];
  const quiz = await Quiz.create({
    topic,
    questions,
    total: questions.length,
    user: req.user._id
  });
  res.status(201).json({
    quiz,
    meta: {
      aiProvider: generated.aiProvider,
      model: generated.model,
      generationError: generated.generationError,
      usedSyllabusContext: Boolean(context)
    }
  });
});

export const submitQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id });
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });

  const answers = req.body.answers || {};
  let score = 0;
  quiz.questions = quiz.questions.map((question, index) => {
    const selectedAnswer = answers[index] || "";
    const isCorrect = selectedAnswer === question.answer;
    if (isCorrect) score += 1;
    return { ...question.toObject(), selectedAnswer, isCorrect };
  });
  quiz.score = score;
  quiz.total = quiz.questions.length;
  quiz.completedAt = new Date();
  await quiz.save();

  if (score / Math.max(quiz.total, 1) < 0.6) {
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { "progress.weakTopics": quiz.topic, quizzesAttempted: quiz._id } });
  } else {
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { quizzesAttempted: quiz._id } });
  }

  res.json({ quiz, performance: { score, total: quiz.total, percentage: Math.round((score / Math.max(quiz.total, 1)) * 100) } });
});
