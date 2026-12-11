import jwt from "jsonwebtoken";
import { GraphQLError } from "graphql";
import User from "../models/User.js";

export function createToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

export async function getCurrentUser(req) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) return null;

  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    return user?.isActive ? user : null;
  } catch {
    return null;
  }
}

export function requireAuth(user) {
  if (!user) throw new GraphQLError("Authentication required", {
    extensions: { code: "UNAUTHENTICATED" }
  });
}

export function requireAdmin(user) {
  requireAuth(user);
  if (user.role !== "ADMIN") throw new GraphQLError("Admin access required", {
    extensions: { code: "FORBIDDEN" }
  });
}
