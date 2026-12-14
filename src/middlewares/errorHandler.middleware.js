import { ApiError } from "../utils/ApiError.js";
import { env } from "../config/env.js";

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = 500;
  let message = "Internal Server Error";
  let errors = [];

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON in request body";
  } else if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body too large";
  }

  if (statusCode >= 500) {
    console.error(`[${req.method} ${req.originalUrl}]`, err);
    message = "Internal Server Error";
  }

  const body = {
    statusCode,
    message,
    errors,
    success: false,
  };

  if (env.isDevelopment) {
    body.stack = err.stack;
  }

  res.status(statusCode).json(body);
};

export { errorHandler };
