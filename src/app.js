import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { env } from "./config/env.js";
import { ApiResponse } from "./utils/ApiResponse.js";
import { notFound } from "./middlewares/notFound.middleware.js";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";

const app = express();

app.disable("x-powered-by");

app.use(morgan(env.isDevelopment ? "dev" : "combined"));
app.use(
  cors({
    origin: env.corsOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: "16kb" }));
app.use(cookieParser());

app.get("/api/v1/healthcheck", (req, res) => {
  res
    .status(200)
    .json(new ApiResponse(200, { status: "healthy" }, "Server is running"));
});

app.use(notFound);
app.use(errorHandler);

export { app };
