import { ApiError } from "../utils/ApiError.js";

const validate =
  (validator, source = "body") =>
  (req, _res, next) => {
    const { value, errors } = validator(req[source]);

    if (errors.length > 0) {
      throw new ApiError(422, "Validation failed", errors);
    }

    if (source === "body") {
      req.body = value;
    }
    next();
  };

export { validate };
