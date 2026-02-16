import { Student } from "../models/Student.js";

// ADMIN: POST /api/students  (add a student)
export async function createStudent(req, res) {
  const {
    studentNumber,
    password,
    firstName,
    lastName,
    address,
    city,
    phone,
    email,
    program,
    strongestSkill,
    graduationYear,
    role,
  } = req.body;

  if (
    !studentNumber ||
    !password ||
    !firstName ||
    !lastName ||
    !address ||
    !city ||
    !phone ||
    !email ||
    !program
  ) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const exists = await Student.findOne({
    $or: [{ studentNumber }, { email: email.toLowerCase() }],
  });

  if (exists) {
    return res
      .status(409)
      .json({
        message: "Student with same studentNumber or email already exists",
      });
  }

  const student = new Student({
    studentNumber,
    firstName,
    lastName,
    address,
    city,
    phone,
    email,
    program,
    strongestSkill: strongestSkill || "",
    graduationYear: graduationYear ?? null,
    role: role === "admin" ? "admin" : "student",
  });

  await student.setPassword(password);
  await student.save();

  return res.status(201).json({
    message: "Student created",
    student,
  });
}

// ADMIN: GET /api/students (list all students)
export async function listStudents(req, res) {
  const students = await Student.find().sort({ createdAt: -1 });
  return res.json({ count: students.length, students });
}
