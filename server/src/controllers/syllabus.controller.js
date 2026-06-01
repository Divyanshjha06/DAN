import Syllabus from "../models/Syllabus.js";
import { extractTopicsFromSyllabus } from "../ai/ai.service.js";
import { chunkText, storeSyllabusEmbeddings } from "../services/chroma.service.js";
import { parsePdf } from "../services/pdf.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const uploadSyllabus = asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "PDF syllabus is required" });

  const rawText = await parsePdf(req.file.path);
  const extracted = await extractTopicsFromSyllabus(rawText);
  const syllabus = await Syllabus.create({
    uploadedBy: req.user._id,
    fileName: req.file.filename,
    originalName: req.file.originalname,
    filePath: req.file.path,
    rawText,
    extractedTopics: extracted.topics || []
  });

  await storeSyllabusEmbeddings({ syllabusId: syllabus._id, userId: req.user._id, chunks: chunkText(rawText) });
  res.status(201).json({ syllabus });
});

export const listSyllabi = asyncHandler(async (req, res) => {
  const syllabi = await Syllabus.find({ uploadedBy: req.user._id }).sort({ createdAt: -1 });
  res.json({ syllabi });
});

export const getSyllabus = asyncHandler(async (req, res) => {
  const syllabus = await Syllabus.findOne({ _id: req.params.id, uploadedBy: req.user._id });
  if (!syllabus) return res.status(404).json({ message: "Syllabus not found" });
  res.json({ syllabus });
});
