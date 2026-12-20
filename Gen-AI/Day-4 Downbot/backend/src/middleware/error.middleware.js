import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const { JsonWebTokenError, TokenExpiredError } = jwt;

/**
 * Converts application, database, and token errors into the shared error envelope.
 * @param {Error & {statusCode?: number, errors?: {field: string, message: string}[], code?: number, keyValue?: object, path?: string, value?: unknown}} error
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @returns {void}
 */
export function errorMiddleware(error, req, res, next) {
  let statusCode = 500;
  let message = "Internal server error";
  let errors = [];

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    errors = error.errors;
  } else if (error?.code === 11000) {
    statusCode = 409;
    message = "A user with this value already exists";
    const field = Object.keys(error.keyValue || {})[0] || "email";
    errors = [{ field, message: `${field} is already in use` }];
  } else if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = "Invalid value";
    errors = [{ field: error.path, message: "Invalid value" }];
  } else if (error instanceof JsonWebTokenError || error instanceof TokenExpiredError) {
    statusCode = 401;
    message = "Invalid or expired token";
  } else {
    console.error("Unhandled request error:", error);
  }

  const payload = { success: false, message, errors };
  if (env.nodeEnv !== "production" && error?.stack) {
    payload.stack = error.stack;
  }
  res.status(statusCode).json(payload);
}
