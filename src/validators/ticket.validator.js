import { TICKET_PRIORITIES, TICKET_STATUSES } from "../constants.js";
import {
  isPlainObject,
  bodyNotObjectResult,
  checkTrimmedText,
  checkOneOf,
  checkUuid,
} from "./common.validator.js";

const ALLOWED_PRIORITIES = Object.values(TICKET_PRIORITIES);
const ALLOWED_STATUSES = Object.values(TICKET_STATUSES);

const validateCreateTicket = (body) => {
  if (!isPlainObject(body)) return bodyNotObjectResult();

  const errors = [];
  const title = checkTrimmedText(body, "title", 200, errors);
  const description = checkTrimmedText(body, "description", 5000, errors);
  const priority =
    body.priority === undefined
      ? TICKET_PRIORITIES.MEDIUM
      : checkOneOf(body, "priority", ALLOWED_PRIORITIES, errors);

  if (errors.length > 0) return { errors };
  return { errors: [], value: { title, description, priority } };
};

// PUT sends the whole editable ticket, so every field is required:
// a missing field is an error, not "keep the old value".
const validateReplaceTicket = (body) => {
  if (!isPlainObject(body)) return bodyNotObjectResult();

  const errors = [];
  const title = checkTrimmedText(body, "title", 200, errors);
  const description = checkTrimmedText(body, "description", 5000, errors);
  const priority = checkOneOf(body, "priority", ALLOWED_PRIORITIES, errors);

  if (errors.length > 0) return { errors };
  return { errors: [], value: { title, description, priority } };
};

const validateUpdateStatus = (body) => {
  if (!isPlainObject(body)) return bodyNotObjectResult();

  const errors = [];
  const status = checkOneOf(body, "status", ALLOWED_STATUSES, errors);

  if (errors.length > 0) return { errors };
  return { errors: [], value: { status } };
};

const validateAssignTicket = (body) => {
  if (!isPlainObject(body)) return bodyNotObjectResult();

  const errors = [];
  const agentId = checkUuid(body, "agentId", errors);

  if (errors.length > 0) return { errors };
  return { errors: [], value: { agentId } };
};

export {
  validateCreateTicket,
  validateReplaceTicket,
  validateUpdateStatus,
  validateAssignTicket,
};
