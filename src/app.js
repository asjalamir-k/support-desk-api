import express from "express";
import { ApiResponse } from "./utils/ApiResponse.js";
import { notFound } from "./middlewares/notFound.middleware.js";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";

const app = express();

app.use(express.json());

app.get("/api/v1/healthcheck", (req, res) => {
  res
    .status(200)
    .json(new ApiResponse(200, { status: "healthy" }, "Server is running"));
});

app.use(notFound);
app.use(errorHandler);

export { app };
