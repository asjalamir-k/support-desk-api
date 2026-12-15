import { ApiError } from "../utils/ApiError.js";

const validate = (validator) => (req, _res, next) => {
  const { value, errors } = validator(req.body);

  if (errors.length > 0) {
    throw new ApiError(422, "Validation failed", errors);
  }

  req.body = value;
  next();
};

export { validate };
