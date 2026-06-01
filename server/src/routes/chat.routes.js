import { Router } from "express";
import { body } from "express-validator";
import { chat, getChatHistory } from "../controllers/chat.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

router.use(protect);
router.post("/", [body("message").trim().isLength({ min: 2 })], validate, chat);
router.get("/", getChatHistory);

export default router;
