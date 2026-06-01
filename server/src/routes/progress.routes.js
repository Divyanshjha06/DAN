import { Router } from "express";
import { body } from "express-validator";
import { completeTopic, getProgress } from "../controllers/progress.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

router.use(protect);
router.get("/", getProgress);
router.patch("/topic", [body("topic").trim().isLength({ min: 2 })], validate, completeTopic);

export default router;
