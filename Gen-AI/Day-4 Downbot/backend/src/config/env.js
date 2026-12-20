import "dotenv/config";

const required = (name) => {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const accessTokenSecret = required("ACCESS_TOKEN_SECRET");
const refreshTokenSecret = required("REFRESH_TOKEN_SECRET");

if (accessTokenSecret.length < 32 || refreshTokenSecret.length < 32) {
  throw new Error("JWT secrets must be at least 32 characters long.");
}

if (accessTokenSecret === refreshTokenSecret) {
  throw new Error("Access and refresh token secrets must be different.");
}

const nodeEnv = process.env.NODE_ENV?.trim() || "development";
if (!["development", "production", "test"].includes(nodeEnv)) {
  throw new Error("NODE_ENV must be development, production, or test.");
}

const port = Number(process.env.PORT || 5000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port.");
}

/**
 * Validated immutable application configuration.
 */
export const env = Object.freeze({
  mongodbUri: required("MONGODB_URI"),
  port,
  nodeEnv,
  accessTokenSecret,
  refreshTokenSecret,
  cohereApiKey: process.env.COHERE_API_KEY?.trim() || null,
});
