import bcrypt from "bcrypt";
import { pool } from "../db/index.js";
import { ApiError } from "../utils/ApiError.js";
import { BCRYPT_SALT_ROUNDS, PG_ERROR_CODES } from "../constants.js";

const registerUser = async ({ fullName, email, password }) => {
  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  try {
    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, full_name AS "fullName", email, role, created_at AS "createdAt"`,
      [fullName, email, passwordHash]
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

export { registerUser };
