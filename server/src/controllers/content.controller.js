import Note from "../models/Note.js";
import Question from "../models/Question.js";
import Syllabus from "../models/Syllabus.js";
import { generateStudyContent } from "../ai/ai.service.js";
import { retrieveContext } from "../services/chroma.service.js";
import { searchYoutubeVideos } from "../services/youtube.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const generateContent = asyncHandler(async (req, res) => {
  const { topic, difficulty = "intermediate", syllabusId } = req.body;
  const syllabus = syllabusId
    ? await Syllabus.findOne({ _id: syllabusId, uploadedBy: req.user._id })
    : await Syllabus.findOne({ uploadedBy: req.user._id }).sort({ createdAt: -1 });
  const extractedTopic = syllabus?.extractedTopics?.find((item) => item.title === topic || topic.includes(item.title) || item.title.includes(topic));
  const topicContext = [extractedTopic?.chapter, extractedTopic?.title, extractedTopic?.description].filter(Boolean).join("\n");
  const context =
    (await retrieveContext(topic, req.user._id)) ||
    [topicContext, syllabus?.rawText?.slice(0, 3000)].filter(Boolean).join("\n\n");
  const [content, videos] = await Promise.all([
    generateStudyContent({ topic, difficulty, context }),
    searchYoutubeVideos(topic)
  ]);

  const note = await Note.create({
    user: req.user._id,
    syllabus: syllabus?._id,
    topic,
    chapter: req.body.chapter || "General",
    generatedNotes: content.notes,
    summary: content.summary,
    formulas: content.formulas || [],
    flashcards: content.flashcards || [],
    videos
  });

  const questions = await Question.create({
    user: req.user._id,
    syllabus: syllabus?._id,
    topic,
    MCQs: content.mcqs || [],
    subjectiveQuestions: content.subjectiveQuestions || [],
    difficulty
  });

  res.status(201).json({
    note,
    questions,
    meta: {
      aiProvider: content.aiProvider,
      model: content.model,
      generationError: content.generationError,
      usedSyllabusContext: Boolean(context)
    }
  });
});

export const getTopicContent = asyncHandler(async (req, res) => {
  const topic = decodeURIComponent(req.params.topic);
  const [note, questions] = await Promise.all([
    Note.findOne({ user: req.user._id, topic }).sort({ createdAt: -1 }),
    Question.findOne({ user: req.user._id, topic }).sort({ createdAt: -1 })
  ]);
  res.json({ note, questions });
});
