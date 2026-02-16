import mongoose from "mongoose";
import { config } from "../config/config.js";
import { Student } from "../models/Student.js";

async function run() {
  await mongoose.connect(config.mongoUri);

  const studentNumber = "A0001";
  const existing = await Student.findOne({ studentNumber });
  if (existing) {
    console.log("Admin already exists:", existing.studentNumber);
    process.exit(0);
  }

  const admin = new Student({
    studentNumber,
    firstName: "Admin",
    lastName: "User",
    address: "1 Admin St",
    city: "Toronto",
    phone: "000-000-0000",
    email: "admin@lab.com",
    program: "COMP308",
    strongestSkill: "Backend",
    graduationYear: 2026,
    role: "admin",
  });

  await admin.setPassword("Admin123!");
  await admin.save();

  console.log("✅ Seeded admin:", studentNumber, "password: Admin123!");
  process.exit(0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
