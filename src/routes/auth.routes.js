import { Router } from "express";
import {
  signup,
  login,
  refresh,
  logout,
  getCurrentUser,
} from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validateSignup, validateLogin } from "../validators/auth.validator.js";

const authRouter = Router();

authRouter.route("/signup").post(validate(validateSignup), signup);
authRouter.route("/login").post(validate(validateLogin), login);
authRouter.route("/refresh").post(refresh);
authRouter.route("/logout").post(logout);
authRouter.route("/me").get(verifyJWT, getCurrentUser);

export { authRouter };
