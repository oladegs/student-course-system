import { Router } from "express";
import { createStudent, listStudents } from "../controllers/students.js";
import { requireAuth } from "../middlewares/auth.js";
import { requireRole } from "../middlewares/role.js";

const router = Router();

// Admin-only
router.post("/", requireAuth, requireRole("admin"), createStudent);
router.get("/", requireAuth, requireRole("admin"), listStudents);

export default router;
