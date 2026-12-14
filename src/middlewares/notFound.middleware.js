import { ApiError } from "../utils/ApiError.js";

const notFound = (req, _res) => {
  throw new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`);
};

export { notFound };
