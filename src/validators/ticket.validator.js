import { TICKET_PRIORITIES } from "../constants.js";
import {
  isPlainObject,
  bodyNotObjectResult,
  checkTrimmedText,
  checkOneOf,
} from "./common.validator.js";

const ALLOWED_PRIORITIES = Object.values(TICKET_PRIORITIES);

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

export { validateCreateTicket };
