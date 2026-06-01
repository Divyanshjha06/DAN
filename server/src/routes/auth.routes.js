import { Router } from "express";
import { body } from "express-validator";
import { googleLogin, login, me, signup } from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

router.post(
  "/signup",
  [body("name").trim().isLength({ min: 2 }), body("email").isEmail().normalizeEmail(), body("password").isLength({ min: 6 })],
  validate,
  signup
);
router.post("/login", [body("email").isEmail().normalizeEmail(), body("password").notEmpty()], validate, login);
router.post("/google", [body("credential").isString().notEmpty()], validate, googleLogin);
router.get("/me", protect, me);

export default router;
