import { ApiResponse } from "../utils/ApiResponse.js";
import { registerUser, loginUser } from "../services/auth.service.js";

const signup = async (req, res) => {
  const user = await registerUser(req.body);

  res
    .status(201)
    .json(new ApiResponse(201, user, "User registered successfully"));
};

const login = async (req, res) => {
  const { user, accessToken } = await loginUser(req.body);

  res
    .status(200)
    .json(
      new ApiResponse(200, { user, accessToken }, "Logged in successfully")
    );
};

const getCurrentUser = (req, res) => {
  res.status(200).json(new ApiResponse(200, req.user, "Current user"));
};

export { signup, login, getCurrentUser };
