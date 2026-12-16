import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import {
  registerUser,
  loginUser,
  refreshSession,
  logoutSession,
} from "../services/auth.service.js";

const REFRESH_COOKIE_NAME = "refreshToken";

const baseCookieOptions = () => ({
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite: "strict",
  path: "/api/v1/auth",
});

const refreshCookieOptions = () => ({
  ...baseCookieOptions(),
  maxAge: env.refreshTokenExpiryMs,
});

const readRefreshCookie = (req) => {
  const rawToken = req.cookies[REFRESH_COOKIE_NAME];
  return typeof rawToken === "string" && rawToken.length > 0 ? rawToken : null;
};

const signup = async (req, res) => {
  const user = await registerUser(req.body);

  res
    .status(201)
    .json(new ApiResponse(201, user, "User registered successfully"));
};

const login = async (req, res) => {
  const { user, accessToken, refreshToken } = await loginUser(req.body);

  res
    .cookie(REFRESH_COOKIE_NAME, refreshToken.token, refreshCookieOptions())
    .status(200)
    .json(
      new ApiResponse(200, { user, accessToken }, "Logged in successfully")
    );
};

const refresh = async (req, res) => {
  const rawToken = readRefreshCookie(req);

  if (!rawToken) {
    throw new ApiError(401, "Refresh token is missing");
  }

  const { accessToken, refreshToken } = await refreshSession(rawToken);

  res
    .cookie(REFRESH_COOKIE_NAME, refreshToken.token, refreshCookieOptions())
    .status(200)
    .json(new ApiResponse(200, { accessToken }, "Token refreshed"));
};

const logout = async (req, res) => {
  const rawToken = readRefreshCookie(req);

  if (rawToken) {
    await logoutSession(rawToken);
  }

  res
    .clearCookie(REFRESH_COOKIE_NAME, baseCookieOptions())
    .status(200)
    .json(new ApiResponse(200, null, "Logged out successfully"));
};

const getCurrentUser = (req, res) => {
  res.status(200).json(new ApiResponse(200, req.user, "Current user"));
};

export { signup, login, refresh, logout, getCurrentUser };
