import "dotenv/config";
import { env } from "./config/env.js";
import { connectDB } from "./db/index.js";
import { app } from "./app.js";

try {
  await connectDB();
} catch (err) {
  console.error("Could not connect to PostgreSQL:", err.message || err.code);
  process.exit(1);
}

app.listen(env.port, () => {
  console.log(
    `Server running on http://localhost:${env.port} (${env.nodeEnv})`
  );
});
