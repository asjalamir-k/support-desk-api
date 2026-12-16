import "dotenv/config";
import bcrypt from "bcrypt";
import { env } from "../../config/env.js";
import { pool } from "../index.js";
import { BCRYPT_SALT_ROUNDS, USER_ROLES } from "../../constants.js";

// One fixed account per role for local testing. Safe to run again: it resets
// these three accounts (name, role, password) and touches nothing else.
const DEMO_PASSWORD = "demo12345";
const DEMO_USERS = [
  {
    fullName: "Demo Customer",
    email: "customer@demo.local",
    role: USER_ROLES.CUSTOMER,
  },
  { fullName: "Demo Agent", email: "agent@demo.local", role: USER_ROLES.AGENT },
  { fullName: "Demo Admin", email: "admin@demo.local", role: USER_ROLES.ADMIN },
];

if (env.nodeEnv === "production") {
  console.error("Refusing to seed demo users in production");
  process.exit(1);
}

try {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, BCRYPT_SALT_ROUNDS);

  for (const user of DEMO_USERS) {
    await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO UPDATE
       SET full_name = EXCLUDED.full_name,
           password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role,
           updated_at = now()`,
      [user.fullName, user.email, passwordHash, user.role]
    );
    console.log(`${user.role.padEnd(8)} ${user.email}`);
  }
  console.log(`Password for all: ${DEMO_PASSWORD}`);
} catch (err) {
  console.error("Seeding demo users failed:", err.message || err.code);
  process.exitCode = 1;
} finally {
  await pool.end();
}
