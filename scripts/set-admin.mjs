// Create or reset the website admin login:
//   npm run set-admin -- you@example.com YourNewPassword
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

for (const f of [".env.local", ".env"]) { try { process.loadEnvFile(f); } catch {} }

const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.error("Usage: npm run set-admin -- you@example.com YourNewPassword   (password: 8+ characters)");
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);
const users = mongoose.connection.db.collection("users");
const now = new Date();
await users.updateOne(
  { email: email.toLowerCase() },
  { $set: { password: await bcrypt.hash(password, 10), role: "admin", updatedAt: now }, $setOnInsert: { name: "Administrator", createdAt: now, __v: 0 } },
  { upsert: true }
);
console.log(`[ok] Admin login ready: ${email.toLowerCase()}  ->  /admin`);
await mongoose.disconnect();
