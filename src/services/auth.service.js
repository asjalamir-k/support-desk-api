import bcrypt from "bcrypt";
import { pool } from "../db/index.js";
import { ApiError } from "../utils/ApiError.js";
import { BCRYPT_SALT_ROUNDS, USER_ROLES } from "../constants.js";
import { createUser } from "./user.service.js";
import { generateAccessToken } from "./token.service.js";
import {
  createRefreshToken,
  rotateRefreshToken,
  revokeRefreshTokenFamily,
} from "./refreshToken.service.js";

const DUMMY_PASSWORD_HASH = await bcrypt.hash(
  "dummy-password-used-to-equalize-login-timing",
  BCRYPT_SALT_ROUNDS
);

const registerUser = async ({ fullName, email, password }) =>
  createUser({ fullName, email, password, role: USER_ROLES.CUSTOMER });

const loginUser = async ({ email, password }) => {
  const result = await pool.query(
    `SELECT id, full_name AS "fullName", email, role,
            created_at AS "createdAt", password_hash AS "passwordHash"
     FROM users
     WHERE email = $1`,
    [email]
  );
  const user = result.rows[0];

  const passwordMatches = await bcrypt.compare(
    password,
    user ? user.passwordHash : DUMMY_PASSWORD_HASH
  );

  if (!user || !passwordMatches) {
    throw new ApiError(401, "Invalid email or password");
  }

  const accessToken = generateAccessToken(user.id);
  const refreshToken = await createRefreshToken(user.id);

  return {
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    },
    accessToken,
    refreshToken,
  };
};

const refreshSession = async (rawToken) => {
  const { userId, refreshToken } = await rotateRefreshToken(rawToken);

  return { accessToken: generateAccessToken(userId), refreshToken };
};

const logoutSession = async (rawToken) => {
  await revokeRefreshTokenFamily(rawToken);
};

export { registerUser, loginUser, refreshSession, logoutSession };
