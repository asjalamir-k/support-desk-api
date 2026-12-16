import { Router } from "express";
import { getUsers } from "../controllers/user.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/authorize.middleware.js";
import { USER_ROLES } from "../constants.js";

const userRouter = Router();

userRouter.use(verifyJWT);

userRouter.route("/").get(authorize(USER_ROLES.ADMIN), getUsers);

export { userRouter };
