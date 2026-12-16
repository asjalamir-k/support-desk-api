import { Router } from "express";
import { getComments, postComment } from "../controllers/comment.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { validateIdParam } from "../validators/common.validator.js";
import { validateCreateComment } from "../validators/comment.validator.js";

// Mounted at /tickets/:id/comments. mergeParams lets this router read the
// parent's :id. verifyJWT already ran in the ticket router.
// Every role may comment; the service checks the user can see the ticket.
const commentRouter = Router({ mergeParams: true });

commentRouter
  .route("/")
  .get(validate(validateIdParam, "params"), getComments)
  .post(
    validate(validateIdParam, "params"),
    validate(validateCreateComment),
    postComment
  );

export { commentRouter };
