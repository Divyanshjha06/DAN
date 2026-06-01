import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const progressSchema = new mongoose.Schema(
  {
    completedTopics: [{ type: String }],
    bookmarkedNotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Note" }],
    weakTopics: [{ type: String }],
    studyStreak: { type: Number, default: 0 }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: {
      type: String,
      required() {
        return this.authProvider === "local";
      },
      minlength: 6,
      select: false
    },
    authProvider: { type: String, enum: ["local", "google"], default: "local" },
    googleId: { type: String, index: true, sparse: true },
    avatar: { type: String, default: "" },
    role: { type: String, enum: ["student", "admin"], default: "student" },
    progress: { type: progressSchema, default: () => ({}) },
    quizzesAttempted: [{ type: mongoose.Schema.Types.ObjectId, ref: "Quiz" }]
  },
  { timestamps: true }
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.password || !this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = function matchPassword(password) {
  return bcrypt.compare(password, this.password);
};

export default mongoose.model("User", userSchema);
