import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { findUserById } from "../DAO/user.dao.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * Resolves the bearer access token and attaches its user to the request.
 * @type {import("express").RequestHandler}
 */
export const requireAuth = asyncHandler(async (req, res, next) => {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    throw new AppError(401, "Authentication required");
  }

  const token = authorization.slice("Bearer ".length).trim();
  if (!token) throw new AppError(401, "Authentication required");

  const claims = jwt.verify(token, env.accessTokenSecret);
  if (typeof claims === "string" || typeof claims.id !== "string") {
    throw new AppError(401, "Invalid or expired token");
  }

  const user = await findUserById(claims.id);
  if (!user) throw new AppError(401, "Invalid or expired token");

  req.user = user;
  next();
});
