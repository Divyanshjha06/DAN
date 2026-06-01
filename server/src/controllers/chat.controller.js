import ChatHistory from "../models/ChatHistory.js";
import { tutorReply } from "../ai/ai.service.js";
import { retrieveContext } from "../services/chroma.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const chat = asyncHandler(async (req, res) => {
  const { message, topic = "General" } = req.body;
  let history = await ChatHistory.findOne({ user: req.user._id, topic });
  if (!history) history = await ChatHistory.create({ user: req.user._id, topic, messages: [] });

  const context = (await retrieveContext(`${topic}\n${message}`, req.user._id)).slice(0, 1800);
  const answer = await tutorReply({ topic, message, context, history: history.messages });

  history.messages.push({ role: "user", content: message }, { role: "assistant", content: answer });
  await history.save();
  res.json({ answer, history });
});

export const getChatHistory = asyncHandler(async (req, res) => {
  const histories = await ChatHistory.find({ user: req.user._id }).sort({ updatedAt: -1 });
  res.json({ histories });
});
