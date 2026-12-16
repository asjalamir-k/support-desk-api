import { ApiResponse } from "../utils/ApiResponse.js";
import {
  listUsers,
  createUser,
  updateUserRole,
} from "../services/user.service.js";

const getUsers = async (_req, res) => {
  const users = await listUsers();

  res.status(200).json(new ApiResponse(200, users, "Users fetched"));
};

const createUserByAdmin = async (req, res) => {
  const user = await createUser(req.body);

  res.status(201).json(new ApiResponse(201, user, "User created"));
};

const changeUserRole = async (req, res) => {
  const user = await updateUserRole({
    targetUserId: req.params.id,
    role: req.body.role,
    actingUserId: req.user.id,
  });

  res.status(200).json(new ApiResponse(200, user, "User role updated"));
};

export { getUsers, createUserByAdmin, changeUserRole };
