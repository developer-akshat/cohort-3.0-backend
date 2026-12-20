import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

/**
 * Creates a short-lived access token.
 * @param {{id: string, email: string}} payload
 * @returns {string}
 */
export function createAccessToken(payload) {
  return jwt.sign(payload, env.accessTokenSecret, {
    expiresIn: "15m",
    jwtid: randomUUID(),
  });
}

/**
 * Creates a rotating refresh token.
 * @param {{id: string, email: string}} payload
 * @returns {string}
 */
export function createRefreshToken(payload) {
  return jwt.sign(payload, env.refreshTokenSecret, {
    expiresIn: "7d",
    jwtid: randomUUID(),
  });
}

/**
 * Verifies a refresh token and returns its identity claims.
 * @param {string} token
 * @returns {{id: string, email: string}}
 */
export function verifyRefreshToken(token) {
  return jwt.verify(token, env.refreshTokenSecret);
}
