import {
  isPlainObject,
  bodyNotObjectResult,
  checkTrimmedText,
} from "./common.validator.js";

const validateCreateComment = (body) => {
  if (!isPlainObject(body)) return bodyNotObjectResult();

  const errors = [];
  const text = checkTrimmedText(body, "body", 2000, errors);

  if (errors.length > 0) return { errors };
  return { errors: [], value: { body: text } };
};

export { validateCreateComment };
