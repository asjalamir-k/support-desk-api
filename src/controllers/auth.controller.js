import { env } from "../config/env.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { registerUser, loginUser } from "../services/auth.service.js";

const REFRESH_COOKIE_NAME = "refreshToken";

const refreshCookieOptions = () => ({
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite: "strict",
  path: "/api/v1/auth",
  maxAge: env.refreshTokenExpiryMs,
});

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

const getCurrentUser = (req, res) => {
  res.status(200).json(new ApiResponse(200, req.user, "Current user"));
};

export { signup, login, getCurrentUser };
