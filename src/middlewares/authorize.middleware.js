import { ApiError } from "../utils/ApiError.js";

const authorize =
  (...allowedRoles) =>
  (req, _res, next) => {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(
        403,
        "You do not have permission to perform this action"
      );
    }

    next();
  };

export { authorize };
