import crypto from "node:crypto";
import { pool } from "../db/index.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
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

const rotateRefreshToken = async (rawToken) => {
  const client = await pool.connect();
  let reuseDetected = false;
  let rotated;

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `SELECT id, user_id AS "userId", family_id AS "familyId",
              revoked_at IS NOT NULL AS "isRevoked",
              replaced_by IS NOT NULL AS "wasRotated",
              expires_at <= now() AS "isExpired"
       FROM refresh_tokens
       WHERE token_hash = $1
       FOR UPDATE`,
      [hashToken(rawToken)]
    );
    const stored = result.rows[0];

    if (!stored) {
      throw new ApiError(401, "Invalid refresh token");
    }

    if (stored.isRevoked && !stored.wasRotated) {
      throw new ApiError(401, "Refresh token has been revoked");
    }

    if (stored.isRevoked) {
      await client.query(
        `UPDATE refresh_tokens
         SET revoked_at = now()
         WHERE family_id = $1 AND revoked_at IS NULL`,
        [stored.familyId]
      );
      reuseDetected = true;
    } else if (stored.isExpired) {
      throw new ApiError(401, "Refresh token has expired");
    } else {
      const newToken = await createRefreshToken(
        stored.userId,
        stored.familyId,
        client
      );
      await client.query(
        `UPDATE refresh_tokens
         SET revoked_at = now(), replaced_by = $2
         WHERE id = $1`,
        [stored.id, newToken.id]
      );
      rotated = { userId: stored.userId, refreshToken: newToken };
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }

  if (reuseDetected) {
    throw new ApiError(
      401,
      "Refresh token reuse detected, please log in again"
    );
  }

  return rotated;
};

const revokeRefreshTokenFamily = async (rawToken) => {
  await pool.query(
    `UPDATE refresh_tokens
     SET revoked_at = now()
     WHERE family_id = (
       SELECT family_id FROM refresh_tokens WHERE token_hash = $1
     )
     AND revoked_at IS NULL`,
    [hashToken(rawToken)]
  );
};

export { createRefreshToken, rotateRefreshToken, revokeRefreshTokenFamily };
