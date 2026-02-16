import { Course } from "../models/Course.js";
import { Student } from "../models/Student.js";

// ADMIN: POST /api/courses (create a course offering)
export async function createCourse(req, res) {
  const { courseCode, courseName, section, semester } = req.body;

  if (!courseCode || !courseName || !section || !semester) {
    return res.status(400).json({
      message: "courseCode, courseName, section, semester are required",
    });
  }

  const course = await Course.create({
    courseCode,
    courseName,
    section,
    semester,
    students: [],
  });

  return res.status(201).json({ message: "Course created", course });
}

// ADMIN: GET /api/courses (list all courses)
export async function listCourses(req, res) {
  const courses = await Course.find().sort({ createdAt: -1 });
  return res.json({ count: courses.length, courses });
}

// ADMIN: GET /api/courses/:courseId/students (students taking a course)
export async function listStudentsInCourse(req, res) {
  const { courseId } = req.params;

  const course = await Course.findById(courseId).populate(
    "students",
    "-passwordHash",
  );
  if (!course) return res.status(404).json({ message: "Course not found" });

  return res.json({
    course: {
      id: course._id,
      courseCode: course.courseCode,
      courseName: course.courseName,
      section: course.section,
      semester: course.semester,
    },
    students: course.students,
  });
}

// STUDENT: POST /api/courses/:courseId/enroll (add course)
export async function enrollInCourse(req, res) {
  const studentId = req.user.sub;
  const { courseId } = req.params;

  const course = await Course.findById(courseId);
  if (!course) return res.status(404).json({ message: "Course not found" });

  // Prevent enrolling in another section of the same course+semester
  const alreadyInCourse = await Course.findOne({
    courseCode: course.courseCode,
    semester: course.semester,
    students: studentId,
  });
  if (alreadyInCourse) {
    return res.status(409).json({
      message: "Already enrolled in this course. Please switch sections.",
    });
  }

  // Prevent duplicates
  const already = course.students.some((id) => id.toString() === studentId);
  if (already)
    return res.status(409).json({ message: "Already enrolled in this course" });

  course.students.push(studentId);
  await course.save();

  return res.json({ message: "Enrolled", courseId: course._id });
}

// STUDENT: DELETE /api/courses/:courseId/drop (drop course)
export async function dropCourse(req, res) {
  const studentId = req.user.sub;
  const { courseId } = req.params;

  const course = await Course.findById(courseId);
  if (!course) return res.status(404).json({ message: "Course not found" });

  course.students = course.students.filter((id) => id.toString() !== studentId);
  await course.save();

  return res.json({ message: "Dropped course", courseId: course._id });
}

// STUDENT: GET /api/courses/mine (list all courses taken by student)
export async function listMyCourses(req, res) {
  const studentId = req.user.sub;

  const courses = await Course.find({ students: studentId }).sort({
    createdAt: -1,
  });
  return res.json({ count: courses.length, courses });
}

// STUDENT: GET /api/courses/available (list courses not yet enrolled)
export async function listAvailableCourses(req, res) {
  const studentId = req.user.sub;

  const enrolledCourses = await Course.find(
    { students: studentId },
    "courseCode semester",
  );

  const excludePairs = enrolledCourses.map((course) => ({
    courseCode: course.courseCode,
    semester: course.semester,
  }));

  const query = {
    students: { $ne: studentId },
  };

  if (excludePairs.length > 0) {
    query.$nor = excludePairs;
  }

  const courses = await Course.find(
    query,
    "courseCode courseName section semester",
  ).sort({ createdAt: -1 });

  return res.json({ count: courses.length, courses });
}

// STUDENT: PATCH /api/courses/switch-section
// Body: { courseCode, semester, fromSection, toSection }
export async function switchSection(req, res) {
  const studentId = req.user.sub;
  const { courseCode, semester, fromSection, toSection } = req.body;

  if (!courseCode || !semester || !fromSection || !toSection) {
    return res.status(400).json({
      message: "courseCode, semester, fromSection, toSection are required",
    });
  }

  // Find both course offerings
  const fromCourse = await Course.findOne({
    courseCode,
    semester,
    section: fromSection,
  });
  const toCourse = await Course.findOne({
    courseCode,
    semester,
    section: toSection,
  });

  if (!fromCourse)
    return res.status(404).json({ message: "Original section not found" });
  if (!toCourse)
    return res.status(404).json({ message: "Target section not found" });

  // Ensure student is enrolled in fromCourse
  const enrolled = fromCourse.students.some(
    (id) => id.toString() === studentId,
  );
  if (!enrolled)
    return res
      .status(400)
      .json({ message: "You are not enrolled in the original section" });

  // Remove from old section
  fromCourse.students = fromCourse.students.filter(
    (id) => id.toString() !== studentId,
  );

  // Add to new section if not already there
  const alreadyInNew = toCourse.students.some(
    (id) => id.toString() === studentId,
  );
  if (!alreadyInNew) toCourse.students.push(studentId);

  await Promise.all([fromCourse.save(), toCourse.save()]);

  return res.json({
    message: "Section switched",
    fromCourseId: fromCourse._id,
    toCourseId: toCourse._id,
  });
}

// STUDENT: GET /api/courses/sections?courseCode=...&semester=...
export async function listSections(req, res) {
  const { courseCode, semester } = req.query;

  if (!courseCode || !semester) {
    return res
      .status(400)
      .json({ message: "courseCode and semester are required" });
  }

  const courses = await Course.find(
    {
      courseCode: String(courseCode).trim(),
      semester: String(semester).trim(),
    },
    { section: 1 },
  ).sort({ section: 1 });

  const sections = [
    ...new Set(
      courses
        .map((course) => course.section)
        .filter((section) => typeof section === "string" && section.trim()),
    ),
  ];

  return res.json({ count: sections.length, sections });
}
