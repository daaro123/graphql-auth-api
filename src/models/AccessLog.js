import mongoose from "mongoose";

const accessLogSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true },
  status: { type: String, enum: ["FAILED", "SUCCESS"], required: true },
  message: { type: String, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  ipAddress: { type: String, default: "unknown" },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("AccessLog", accessLogSchema);
