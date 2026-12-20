import { AppError } from "../utils/AppError.js";

/**
 * Forwards unmatched routes to the centralized error middleware.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @returns {void}
 */
export function notFoundMiddleware(req, res, next) {
  next(new AppError(404, "Route not found"));
}
