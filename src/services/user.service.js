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

const listUsers = async () => {
  const result = await pool.query(
    `SELECT id, full_name AS "fullName", email, role, created_at AS "createdAt"
     FROM users
     ORDER BY created_at DESC
     LIMIT 100`
  );

  return result.rows;
};

export { findUserById, listUsers };
