import bcrypt from "bcrypt";
import { pool } from "../db/index.js";
import { ApiError } from "../utils/ApiError.js";
import { BCRYPT_SALT_ROUNDS, PG_ERROR_CODES } from "../constants.js";

const SAFE_USER_COLUMNS = `id, full_name AS "fullName", email, role,
  created_at AS "createdAt"`;

const findUserById = async (id) => {
  const result = await pool.query(
    `SELECT ${SAFE_USER_COLUMNS} FROM users WHERE id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
};

const listUsers = async () => {
  const result = await pool.query(
    `SELECT ${SAFE_USER_COLUMNS}
     FROM users
     ORDER BY created_at DESC
     LIMIT 100`
  );

  return result.rows;
};

const createUser = async ({ fullName, email, password, role }) => {
  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  try {
    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING ${SAFE_USER_COLUMNS}`,
      [fullName, email, passwordHash, role]
    );

    return result.rows[0];
  } catch (err) {
    if (
      err.code === PG_ERROR_CODES.UNIQUE_VIOLATION &&
      err.constraint === "users_email_key"
    ) {
      throw new ApiError(409, "Email is already registered");
    }
    throw err;
  }
};

const updateUserRole = async ({ targetUserId, role, actingUserId }) => {
  if (targetUserId === actingUserId) {
    throw new ApiError(403, "You cannot change your own role");
  }

  const result = await pool.query(
    `UPDATE users
     SET role = $2, updated_at = now()
     WHERE id = $1
     RETURNING ${SAFE_USER_COLUMNS}`,
    [targetUserId, role]
  );

  if (result.rowCount === 0) {
    throw new ApiError(404, "User not found");
  }

  return result.rows[0];
};

export { findUserById, listUsers, createUser, updateUserRole };
