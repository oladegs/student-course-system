import mongoose from "mongoose";

const { Schema } = mongoose;

const courseSchema = new Schema(
  {
    courseCode: { type: String, required: true, trim: true },
    courseName: { type: String, required: true, trim: true },
    section: { type: String, required: true, trim: true },
    semester: { type: String, required: true, trim: true },

    // ✅ Required: reference students
    students: [{ type: Schema.Types.ObjectId, ref: "Student" }],
  },
  { timestamps: true },
);

// Prevent duplicate same course offering (code+semester+section)
courseSchema.index(
  { courseCode: 1, semester: 1, section: 1 },
  { unique: true },
);

export const Course =
  mongoose.models.Course || mongoose.model("Course", courseSchema);
