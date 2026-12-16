import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const JWT_ALGORITHM = "HS256";

const generateAccessToken = (userId) =>
  jwt.sign({}, env.accessTokenSecret, {
    subject: userId,
    expiresIn: env.accessTokenExpiry,
    algorithm: JWT_ALGORITHM,
  });

const verifyAccessToken = (token) =>
  jwt.verify(token, env.accessTokenSecret, {
    algorithms: [JWT_ALGORITHM],
  });

const generateRefreshToken = () => crypto.randomBytes(32).toString("base64url");

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export {
  generateAccessToken,
  verifyAccessToken,
  generateRefreshToken,
  hashToken,
};
