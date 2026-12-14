import express from "express";

const app = express();

app.use(express.json());

app.get("/api/v1/healthcheck", (req, res) => {
  res.status(200).json({ status: "healthy" });
});

export { app };
