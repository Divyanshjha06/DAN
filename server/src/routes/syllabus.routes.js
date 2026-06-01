import { Router } from "express";
import { getSyllabus, listSyllabi, uploadSyllabus } from "../controllers/syllabus.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { uploadPdf } from "../middleware/upload.middleware.js";

const router = Router();

router.use(protect);
router.post("/upload", uploadPdf.single("syllabus"), uploadSyllabus);
router.get("/", listSyllabi);
router.get("/:id", getSyllabus);

export default router;
