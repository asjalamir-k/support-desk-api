import pg from "pg";
import { env } from "../config/env.js";

const { Pool } = pg;

const pool = new Pool({
  connectionString: env.databaseUrl,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on("error", (err) => {
  console.error("Unexpected error on idle PostgreSQL client:", err);
});

const connectDB = async () => {
  const result = await pool.query("SELECT current_database() AS db");
  console.log(`PostgreSQL connected: ${result.rows[0].db}`);
};

export { pool, connectDB };
