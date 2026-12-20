import jwt from "jsonwebtoken";
import {
  clearRefreshToken,
  createUser,
  findUserByEmail,
  findUserById,
  findUserByIdWithRefreshToken,
  updateRefreshToken,
} from "../DAO/user.dao.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createAccessToken,
  createRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js";

const refreshCookieOptions = {
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/api/v1/auth",
};

/**
 * Maps a database user to the public API shape.
 * @param {import("mongoose").HydratedDocument<object>} user
 * @returns {{id: string, name: string, email: string}}
 */
function toPublicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  };
}

/**
 * Issues a token pair, persists the refresh token, and sets its cookie.
 * @param {import("express").Response} res
 * @param {import("mongoose").HydratedDocument<object>} user
 * @param {number} statusCode
 * @param {string} message
 * @returns {Promise<import("express").Response>}
 */
async function issueSession(res, user, statusCode, message) {
  const identity = { id: user._id.toString(), email: user.email };
  const accessToken = createAccessToken(identity);
  const refreshToken = createRefreshToken(identity);
  const updatedUser = await updateRefreshToken(identity.id, refreshToken);
  if (!updatedUser) throw new AppError(404, "User not found");

  res.cookie("refreshToken", refreshToken, refreshCookieOptions);
  return sendSuccess(res, statusCode, message, {
    accessToken,
    user: toPublicUser(updatedUser),
  });
}

/**
 * Registers a new user and starts an authenticated session.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @returns {Promise<import("express").Response>}
 * @throws {AppError}
 */
export const register = asyncHandler(async (req, res) => {
  const user = await createUser({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
  });
  return issueSession(res, user, 201, "Account created");
  return res.status(201).json({
    message: "Account created",
    user: toPublicUser(user),
  });
});

/**
 * Authenticates a user and starts an authenticated session.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @returns {Promise<import("express").Response>}
 * @throws {AppError}
 */
export const login = asyncHandler(async (req, res) => {
  const user = await findUserByEmail(req.body.email);
  if (!user || !(await user.comparePassword(req.body.password))) {
    throw new AppError(401, "Invalid credentials");
  }
  return issueSession(res, user, 200, "Login successful");
});

/**
 * Verifies and rotates the persisted refresh token.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @returns {Promise<import("express").Response>}
 * @throws {AppError}
 */
export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new AppError(401, "Invalid credentials");

  const claims = verifyRefreshToken(token);
  const user = await findUserByIdWithRefreshToken(claims.id);
  if (!user || user.refreshToken !== token) {
    throw new AppError(401, "Invalid credentials");
  }

  return issueSession(res, user, 200, "Session refreshed");
});

/**
 * Invalidates the current refresh token and clears its cookie.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @returns {Promise<import("express").Response>}
 */
export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (token) {
    let claims;
    try {
      claims = verifyRefreshToken(token);
    } catch (error) {
      if (error?.name !== "JsonWebTokenError" && error?.name !== "TokenExpiredError") throw error;
      const decoded = jwt.decode(token);
      if (decoded && typeof decoded === "object" && typeof decoded.id === "string") {
        claims = decoded;
      }
    }

    if (claims && typeof claims.id === "string" && /^[a-f\d]{24}$/i.test(claims.id)) {
      const user = await findUserByIdWithRefreshToken(claims.id);
      if (user?.refreshToken === token) await clearRefreshToken(claims.id);
    }
  }

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: env.nodeEnv === "production",
    sameSite: "strict",
    path: "/api/v1/auth",
  });
  return sendSuccess(res, 200, "Logged out", {});
});

/**
 * Returns the authenticated user's public profile.
 * @param {import("express").Request & {user: object}} req
 * @param {import("express").Response} res
 * @returns {Promise<import("express").Response>}
 * @throws {AppError}
 */
export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await findUserById(req.user._id.toString());
  if (!user) throw new AppError(404, "User not found");
  return sendSuccess(res, 200, "Profile loaded", { user: toPublicUser(user) });
});
