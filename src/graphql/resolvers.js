import bcrypt from "bcryptjs";
import { GraphQLError } from "graphql";
import User from "../models/User.js";
import Profile from "../models/Profile.js";
import AccessLog from "../models/AccessLog.js";
import { createToken, requireAuth, requireAdmin } from "../utils/auth.js";

const badInput = (message) => new GraphQLError(message, {
  extensions: { code: "BAD_USER_INPUT" }
});

async function userWithProfile(user) {
  if (!user) return null;
  const profile = await Profile.findOne({ user: user._id });
  return { ...user.toObject(), id: user._id.toString(), profile };
}

export const resolvers = {
  Query: {
    me: async (_, __, { user }) => {
      requireAuth(user);
      return userWithProfile(user);
    },
    users: async (_, __, { user }) => {
      requireAdmin(user);
      const users = await User.find().sort({ createdAt: -1 });
      return Promise.all(users.map(userWithProfile));
    }
  },
  Mutation: {
    register: async (_, { username, email, password }) => {
      if (password.length < 6) throw badInput("Password must contain at least 6 characters");
      if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) throw badInput("Invalid email");
      const normalizedEmail = email.toLowerCase().trim();
      if (await User.findOne({ $or: [{ email: normalizedEmail }, { username: username.trim() }] })) {
        throw badInput("Username or email already exists");
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      const user = await User.create({
        username: username.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: "USER"
      });
      await Profile.create({ user: user._id });
      const fullUser = await userWithProfile(user);
      return { token: createToken(user), user: fullUser };
    },

    login: async (_, { email, password }, { req }) => {
      const normalizedEmail = email.toLowerCase().trim();
      const user = await User.findOne({ email: normalizedEmail }).select("+password");
      const ipAddress = req.ip || req.socket?.remoteAddress || "unknown";

      if (!user || !(await bcrypt.compare(password, user.password))) {
        await AccessLog.create({
          email: normalizedEmail, status: "FAILED",
          message: "Invalid credentials", ipAddress
        });
        throw new GraphQLError("Invalid credentials", {
          extensions: { code: "UNAUTHENTICATED" }
        });
      }

      if (!user.isActive) {
        await AccessLog.create({
          email: normalizedEmail, status: "FAILED",
          message: "User account is deactivated", user: user._id, ipAddress
        });
        throw new GraphQLError("User account is deactivated", {
          extensions: { code: "FORBIDDEN" }
        });
      }

      await AccessLog.create({
        email: normalizedEmail, status: "SUCCESS",
        message: "Login successful", user: user._id, ipAddress
      });
      return { token: createToken(user), user: await userWithProfile(user) };
    },

    updateMyProfile: async (_, args, { user }) => {
      requireAuth(user);
      const allowed = ["firstName", "lastName", "phone"];
      const updates = Object.fromEntries(
        Object.entries(args).filter(([key, value]) => allowed.includes(key) && value !== undefined)
      );
      const profile = await Profile.findOneAndUpdate(
        { user: user._id }, { $set: updates }, { new: true, upsert: true }
      );
      return profile;
    },

    deactivateUser: async (_, { userId }, { user }) => {
      requireAdmin(user);
      if (user._id.toString() === userId) throw badInput("You cannot deactivate your own account");
      const target = await User.findByIdAndUpdate(
        userId, { $set: { isActive: false, deletedAt: new Date() } }, { new: true }
      );
      if (!target) throw badInput("User not found");
      return userWithProfile(target);
    }
  }
};
