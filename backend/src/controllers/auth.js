import { Student } from "../models/Student.js";
import { signAccessToken, signRefreshToken } from "../utils/tokens.js";
import { setAuthCookies, clearAuthCookies } from "../utils/cookies.js";

// POST /api/auth/login
export async function login(req, res) {
  const { studentNumber, password } = req.body;

  if (!studentNumber || !password) {
    return res
      .status(400)
      .json({ message: "studentNumber and password are required" });
  }

  const student = await Student.findOne({ studentNumber }).select(
    "+passwordHash",
  );
  if (!student) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await student.verifyPassword(password);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  const payload = {
    sub: student._id.toString(),
    studentNumber: student.studentNumber,
    role: student.role,
  };

  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  setAuthCookies(res, { accessToken, refreshToken });

  return res.json({
    message: "Logged in",
    user: {
      id: student._id,
      studentNumber: student.studentNumber,
      firstName: student.firstName,
      lastName: student.lastName,
      role: student.role,
    },
  });
}

// POST /api/auth/logout
export async function logout(req, res) {
  clearAuthCookies(res);
  return res.json({ message: "Logged out" });
}

// GET /api/auth/me
export async function me(req, res) {
  const userId = req.user?.sub;
  const student = await Student.findById(userId);
  if (!student) return res.status(404).json({ message: "User not found" });

  return res.json({
    id: student._id,
    studentNumber: student.studentNumber,
    firstName: student.firstName,
    lastName: student.lastName,
    email: student.email,
    program: student.program,
    role: student.role,
  });
}
