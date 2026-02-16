import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const { Schema } = mongoose;

const studentSchema = new Schema(
  {
    studentNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    // Store hashed password only
    passwordHash: {
      type: String,
      required: true,
      select: false, // do not return by default
    },

    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },

    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email format"],
    },

    program: { type: String, required: true, trim: true },

    // ✅ 2 custom fields (innovation/extra)
    strongestSkill: { type: String, default: "" },
    graduationYear: { type: Number, default: null },

    // Needed for admin-only endpoints
    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },
  },
  { timestamps: true },
);

// Convenience: set password (hash it)
studentSchema.methods.setPassword = async function (plainPassword) {
  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(plainPassword, salt);
};

// Convenience: verify password
studentSchema.methods.verifyPassword = async function (plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

// Hide sensitive field in JSON responses (extra safety)
studentSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    return ret;
  },
});

export const Student =
  mongoose.models.Student || mongoose.model("Student", studentSchema);
