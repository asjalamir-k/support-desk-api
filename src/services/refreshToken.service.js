import crypto from "node:crypto";
import { pool } from "../db/index.js";
import { env } from "../config/env.js";
import { generateRefreshToken, hashToken } from "./token.service.js";

const createRefreshToken = async (
  userId,
  familyId = crypto.randomUUID(),
  db = pool
) => {
  const token = generateRefreshToken();

  const result = await db.query(
    `INSERT INTO refresh_tokens (user_id, token_hash, family_id, expires_at)
     VALUES ($1, $2, $3, now() + $4 * interval '1 millisecond')
     RETURNING id, expires_at AS "expiresAt"`,
    [userId, hashToken(token), familyId, env.refreshTokenExpiryMs]
  );

  return { token, ...result.rows[0] };
};

export { createRefreshToken };
