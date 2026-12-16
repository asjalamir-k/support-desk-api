import "dotenv/config";
import { pool } from "../index.js";

try {
  const result = await pool.query(
    "DELETE FROM refresh_tokens WHERE expires_at < now()"
  );
  console.log(`Deleted ${result.rowCount} expired refresh token(s)`);
} catch (err) {
  console.error("Refresh token cleanup failed:", err.message || err.code);
  process.exitCode = 1;
} finally {
  await pool.end();
}
