import { Router } from "express";
import { body } from "express-validator";
import { generateContent, getTopicContent } from "../controllers/content.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

router.use(protect);
router.post("/generate", [body("topic").trim().isLength({ min: 2 })], validate, generateContent);
router.get("/topic/:topic", getTopicContent);

export default router;
