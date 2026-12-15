import { registerUser } from "../services/auth.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const signup = async (req, res) => {
  const user = await registerUser(req.body);

  res
    .status(201)
    .json(new ApiResponse(201, user, "User registered successfully"));
};

export { signup };
