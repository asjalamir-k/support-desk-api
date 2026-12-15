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

export { generateAccessToken, verifyAccessToken };
