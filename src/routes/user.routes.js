import { Router } from "express";
import {
  getUsers,
  createUserByAdmin,
  changeUserRole,
} from "../controllers/user.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/authorize.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  validateCreateUser,
  validateUpdateRole,
} from "../validators/user.validator.js";
import { validateIdParam } from "../validators/common.validator.js";
import { USER_ROLES } from "../constants.js";

const userRouter = Router();

userRouter.use(verifyJWT, authorize(USER_ROLES.ADMIN));

userRouter
  .route("/")
  .get(getUsers)
  .post(validate(validateCreateUser), createUserByAdmin);

userRouter
  .route("/:id/role")
  .patch(
    validate(validateIdParam, "params"),
    validate(validateUpdateRole),
    changeUserRole
  );

export { userRouter };
