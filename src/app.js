import express from "express";
import { ApiResponse } from "./utils/ApiResponse.js";
import { ApiError } from "./utils/ApiError.js";

const app = express();

app.use(express.json());

app.get("/api/v1/healthcheck", (req, res) => {
  res
    .status(200)
    .json(new ApiResponse(200, { status: "healthy" }, "Server is running"));
});

// TEMPORARY: to see what happens when we throw. Delete after testing.
app.get("/api/v1/test-error", () => {
  throw new ApiError(404, "This is a test error");
});

export { app };
