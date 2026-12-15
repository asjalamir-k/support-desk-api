import { ApiResponse } from "../utils/ApiResponse.js";

const healthcheck = (req, res) => {
  res.status(200).json(
    new ApiResponse(
      200,
      {
        status: "healthy",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
      },
      "Server is running"
    )
  );
};

export { healthcheck };
