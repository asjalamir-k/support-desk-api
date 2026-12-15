const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const requireString = (body, field, errors) => {
  const value = body[field];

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

const validateSignup = (body) => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return {
      errors: [
        { field: "body", message: "Request body must be a JSON object" },
      ],
    };
  }

  const errors = [];

  let fullName = requireString(body, "fullName", errors);
  if (fullName !== undefined) {
    fullName = fullName.trim();
    if (fullName.length === 0) {
      errors.push({ field: "fullName", message: "fullName cannot be empty" });
    } else if (fullName.length > 100) {
      errors.push({
        field: "fullName",
        message: "fullName must be at most 100 characters",
      });
    }
  }

  let email = requireString(body, "email", errors);
  if (email !== undefined) {
    email = email.trim().toLowerCase();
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
  }

  const password = requireString(body, "password", errors);
  if (password !== undefined) {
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
  }

  if (errors.length > 0) {
    return { errors };
  }

  return { errors: [], value: { fullName, email, password } };
};

const validateLogin = (body) => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return {
      errors: [
        { field: "body", message: "Request body must be a JSON object" },
      ],
    };
  }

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

  if (errors.length > 0) {
    return { errors };
  }

  return { errors: [], value: { email, password } };
};

export { validateSignup, validateLogin };
