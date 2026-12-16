import { USER_ROLES } from "../constants.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_ROLES = Object.values(USER_ROLES);

const isPlainObject = (value) =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const bodyNotObjectResult = () => ({
  errors: [{ field: "body", message: "Request body must be a JSON object" }],
});

const requireString = (source, field, errors) => {
  const value = source[field];

  if (value === undefined || value === null) {
    errors.push({ field, message: `${field} is required` });
    return undefined;
  }

  if (typeof value !== "string") {
    errors.push({ field, message: `${field} must be a string` });
    return undefined;
  }

  return value;
};

const checkFullName = (body, errors) => {
  const raw = requireString(body, "fullName", errors);
  if (raw === undefined) return undefined;

  const fullName = raw.trim();
  if (fullName.length === 0) {
    errors.push({ field: "fullName", message: "fullName cannot be empty" });
  } else if (fullName.length > 100) {
    errors.push({
      field: "fullName",
      message: "fullName must be at most 100 characters",
    });
  }
  return fullName;
};

const checkEmail = (body, errors) => {
  const raw = requireString(body, "email", errors);
  if (raw === undefined) return undefined;

  const email = raw.trim().toLowerCase();
  if (email.length === 0) {
    errors.push({ field: "email", message: "email cannot be empty" });
  } else if (email.length > 254) {
    errors.push({
      field: "email",
      message: "email must be at most 254 characters",
    });
  } else if (!EMAIL_REGEX.test(email)) {
    errors.push({
      field: "email",
      message: "email must be a valid email address",
    });
  }
  return email;
};

const checkNewPassword = (body, errors) => {
  const password = requireString(body, "password", errors);
  if (password === undefined) return undefined;

  if (password.length < 8) {
    errors.push({
      field: "password",
      message: "password must be at least 8 characters",
    });
  } else if (Buffer.byteLength(password, "utf8") > 72) {
    errors.push({
      field: "password",
      message: "password must be at most 72 bytes",
    });
  }
  return password;
};

const checkRole = (body, errors) => {
  const role = requireString(body, "role", errors);
  if (role === undefined) return undefined;

  if (!ALLOWED_ROLES.includes(role)) {
    errors.push({
      field: "role",
      message: `role must be one of: ${ALLOWED_ROLES.join(", ")}`,
    });
  }
  return role;
};

const checkUuid = (source, field, errors) => {
  const value = requireString(source, field, errors);
  if (value === undefined) return undefined;

  if (!UUID_REGEX.test(value)) {
    errors.push({ field, message: `${field} must be a valid UUID` });
  }
  return value;
};

const checkTrimmedText = (body, field, maxLength, errors) => {
  const raw = requireString(body, field, errors);
  if (raw === undefined) return undefined;

  const value = raw.trim();
  if (value.length === 0) {
    errors.push({ field, message: `${field} cannot be empty` });
  } else if (value.length > maxLength) {
    errors.push({
      field,
      message: `${field} must be at most ${maxLength} characters`,
    });
  }
  return value;
};

const checkOneOf = (body, field, allowed, errors) => {
  const value = requireString(body, field, errors);
  if (value === undefined) return undefined;

  if (!allowed.includes(value)) {
    errors.push({
      field,
      message: `${field} must be one of: ${allowed.join(", ")}`,
    });
  }
  return value;
};

const validateIdParam = (params) => {
  const errors = [];
  const id = checkUuid(params, "id", errors);

  if (errors.length > 0) return { errors };
  return { errors: [], value: { id } };
};

export {
  isPlainObject,
  bodyNotObjectResult,
  requireString,
  checkFullName,
  checkEmail,
  checkNewPassword,
  checkRole,
  checkUuid,
  checkTrimmedText,
  checkOneOf,
  validateIdParam,
};
