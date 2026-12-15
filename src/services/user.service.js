import { pool } from "../db/index.js";

const findUserById = async (id) => {
  const result = await pool.query(
    `SELECT id, full_name AS "fullName", email, role, created_at AS "createdAt"
     FROM users
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
};

export { findUserById };
