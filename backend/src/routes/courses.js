import { Router } from "express";
import {
  createCourse,
  listCourses,
  listStudentsInCourse,
  listSections,
  listAvailableCourses,
  enrollInCourse,
  dropCourse,
  listMyCourses,
  switchSection,
} from "../controllers/courses.js";

import { requireAuth } from "../middlewares/auth.js";
import { requireRole } from "../middlewares/role.js";

const router = Router();

// Admin routes
router.post("/", requireAuth, requireRole("admin"), createCourse);
router.get("/", requireAuth, requireRole("admin"), listCourses);
router.get(
  "/:courseId/students",
  requireAuth,
  requireRole("admin"),
  listStudentsInCourse,
);

// Student routes
router.get("/available", requireAuth, listAvailableCourses);
router.get("/sections", requireAuth, listSections);
router.get("/mine", requireAuth, listMyCourses);
router.post("/:courseId/enroll", requireAuth, enrollInCourse);
router.delete("/:courseId/drop", requireAuth, dropCourse);
router.patch("/switch-section", requireAuth, switchSection);

export default router;
