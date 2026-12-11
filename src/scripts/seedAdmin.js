import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import Profile from "../models/Profile.js";

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  const username = process.env.ADMIN_USERNAME;
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !email || !password) throw new Error("Configura ADMIN_USERNAME, ADMIN_EMAIL y ADMIN_PASSWORD en .env");

  let admin = await User.findOne({ email });
  if (!admin) {
    admin = await User.create({
      username, email, password: await bcrypt.hash(password, 12), role: "ADMIN"
    });
    await Profile.create({ user: admin._id });
    console.log("Administrador creado:", email);
  } else {
    console.log("Ya existe un usuario con ese correo:", email);
  }
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exit(1);
});
