import { Router } from "express";
import {
  createNewTicket,
  getTickets,
  getTicket,
  putTicket,
  patchTicketStatus,
  assignTicketToAgent,
} from "../controllers/ticket.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/authorize.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  validateCreateTicket,
  validateReplaceTicket,
  validateUpdateStatus,
  validateAssignTicket,
} from "../validators/ticket.validator.js";
import { validateIdParam } from "../validators/common.validator.js";
import { USER_ROLES } from "../constants.js";
import { commentRouter } from "./comment.routes.js";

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

ticketRouter
  .route("/:id")
  .get(validate(validateIdParam, "params"), getTicket)
  .put(
    authorize(USER_ROLES.CUSTOMER),
    validate(validateIdParam, "params"),
    validate(validateReplaceTicket),
    putTicket
  );

ticketRouter
  .route("/:id/status")
  .patch(
    authorize(USER_ROLES.AGENT, USER_ROLES.ADMIN),
    validate(validateIdParam, "params"),
    validate(validateUpdateStatus),
    patchTicketStatus
  );

ticketRouter
  .route("/:id/assign")
  .patch(
    authorize(USER_ROLES.ADMIN),
    validate(validateIdParam, "params"),
    validate(validateAssignTicket),
    assignTicketToAgent
  );

ticketRouter.use("/:id/comments", commentRouter);

export { ticketRouter };
