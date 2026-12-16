import {
  isPlainObject,
  bodyNotObjectResult,
  requireString,
  checkFullName,
  checkEmail,
  checkNewPassword,
} from "./common.validator.js";

const validateSignup = (body) => {
  if (!isPlainObject(body)) return bodyNotObjectResult();

  const errors = [];
  const fullName = checkFullName(body, errors);
  const email = checkEmail(body, errors);
  const password = checkNewPassword(body, errors);

  if (errors.length > 0) return { errors };
  return { errors: [], value: { fullName, email, password } };
};

const validateLogin = (body) => {
  if (!isPlainObject(body)) return bodyNotObjectResult();

  const errors = [];

  let email = requireString(body, "email", errors);
  if (email !== undefined) {
    email = email.trim().toLowerCase();
    if (email.length === 0) {
      errors.push({ field: "email", message: "email cannot be empty" });
    }
  }

  const password = requireString(body, "password", errors);
  if (password !== undefined && password.length === 0) {
    errors.push({ field: "password", message: "password cannot be empty" });
  }

  if (errors.length > 0) return { errors };
  return { errors: [], value: { email, password } };
};

export { validateSignup, validateLogin };
