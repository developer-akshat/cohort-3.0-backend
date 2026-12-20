import { validationResult } from "express-validator";
import { AppError } from "../utils/AppError.js";

/**
 * Rejects requests containing express-validator errors.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @returns {void}
 * @throws {AppError}
 */
export function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((error) => ({
    field: error.path,
    message: error.msg,
  }));
  return next(new AppError(422, "Validation failed", errors));
}
