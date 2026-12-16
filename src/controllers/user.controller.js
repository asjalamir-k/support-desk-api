import { ApiResponse } from "../utils/ApiResponse.js";
import { listUsers } from "../services/user.service.js";

const getUsers = async (_req, res) => {
  const users = await listUsers();

  res.status(200).json(new ApiResponse(200, users, "Users fetched"));
};

export { getUsers };
