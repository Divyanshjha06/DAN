import { Router } from "express";
import { body } from "express-validator";
import { createQuiz, submitQuiz } from "../controllers/quiz.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

router.use(protect);
router.post("/generate", [body("topic").trim().isLength({ min: 2 })], validate, createQuiz);
router.post("/:id/submit", submitQuiz);

export default router;
