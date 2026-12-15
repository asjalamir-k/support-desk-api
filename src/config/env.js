const requiredVars = [
  "NODE_ENV",
  "PORT",
  "CORS_ORIGIN",
  "DATABASE_URL",
  "ACCESS_TOKEN_SECRET",
  "ACCESS_TOKEN_EXPIRY",
];
const allowedNodeEnvs = ["development", "production", "test"];

const errors = [];

for (const name of requiredVars) {
  if (!process.env[name] || process.env[name].trim() === "") {
    errors.push(`${name} is missing`);
  }
}

if (process.env.NODE_ENV && !allowedNodeEnvs.includes(process.env.NODE_ENV)) {
  errors.push(`NODE_ENV must be one of: ${allowedNodeEnvs.join(", ")}`);
}

const port = Number(process.env.PORT);
if (process.env.PORT && (!Number.isInteger(port) || port < 1 || port > 65535)) {
  errors.push("PORT must be a whole number between 1 and 65535");
}

if (
  process.env.ACCESS_TOKEN_SECRET &&
  process.env.ACCESS_TOKEN_SECRET.length < 32
) {
  errors.push("ACCESS_TOKEN_SECRET must be at least 32 characters");
}

const EXPIRY_REGEX = /^\d+[smhd]$/;
if (
  process.env.ACCESS_TOKEN_EXPIRY &&
  !EXPIRY_REGEX.test(process.env.ACCESS_TOKEN_EXPIRY)
) {
  errors.push("ACCESS_TOKEN_EXPIRY must look like 15m, 1h, 30s or 7d");
}

if (errors.length > 0) {
  console.error("❌ Invalid environment configuration:");
  for (const error of errors) {
    console.error(`   - ${error}`);
  }
  process.exit(1);
}

const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV,
  isDevelopment: process.env.NODE_ENV === "development",
  port,
  corsOrigin: process.env.CORS_ORIGIN,
  databaseUrl: process.env.DATABASE_URL,
  accessTokenSecret: process.env.ACCESS_TOKEN_SECRET,
  accessTokenExpiry: process.env.ACCESS_TOKEN_EXPIRY,
});

export { env };
