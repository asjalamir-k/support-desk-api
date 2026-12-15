import { Router } from "express";
import { signup } from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { validateSignup } from "../validators/auth.validator.js";

const authRouter = Router();

authRouter.route("/signup").post(validate(validateSignup), signup);

export { authRouter };
