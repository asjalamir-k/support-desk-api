import { USER_ROLES } from "../constants.js";
import {
  isPlainObject,
  bodyNotObjectResult,
  checkFullName,
  checkEmail,
  checkNewPassword,
  checkRole,
  checkUuid,
} from "./common.validator.js";

const validateCreateUser = (body) => {
  if (!isPlainObject(body)) return bodyNotObjectResult();

  const errors = [];
  const fullName = checkFullName(body, errors);
  const email = checkEmail(body, errors);
  const password = checkNewPassword(body, errors);
  const role =
    body.role === undefined ? USER_ROLES.AGENT : checkRole(body, errors);

  if (errors.length > 0) return { errors };
  return { errors: [], value: { fullName, email, password, role } };
};

const validateUpdateRole = (body) => {
  if (!isPlainObject(body)) return bodyNotObjectResult();

  const errors = [];
  const role = checkRole(body, errors);

  if (errors.length > 0) return { errors };
  return { errors: [], value: { role } };
};

const validateUserIdParam = (params) => {
  const errors = [];
  const id = checkUuid(params, "id", errors);

  if (errors.length > 0) return { errors };
  return { errors: [], value: { id } };
};

export { validateCreateUser, validateUpdateRole, validateUserIdParam };
