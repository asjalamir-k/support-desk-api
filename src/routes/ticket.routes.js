import { Router } from "express";
import {
  createNewTicket,
  getTickets,
  getTicket,
} from "../controllers/ticket.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/authorize.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { validateCreateTicket } from "../validators/ticket.validator.js";
import { validateIdParam } from "../validators/common.validator.js";
import { USER_ROLES } from "../constants.js";

const ticketRouter = Router();

ticketRouter.use(verifyJWT);

ticketRouter
  .route("/")
  .get(getTickets)
  .post(
    authorize(USER_ROLES.CUSTOMER),
    validate(validateCreateTicket),
    createNewTicket
  );

ticketRouter.route("/:id").get(validate(validateIdParam, "params"), getTicket);

export { ticketRouter };
