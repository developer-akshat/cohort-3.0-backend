import { UserModel } from "../models/user.model.js";

/**
 * Persists a new user.
 * @param {{name: string, email: string, password: string}} input
 * @returns {Promise<import("mongoose").HydratedDocument<object>>}
 */
export async function createUser(input) {
  return UserModel.create(input);
}

/**
 * Finds a user by email and includes the password hash for authentication.
 * @param {string} email
 * @returns {Promise<import("mongoose").HydratedDocument<object>|null>}
 */
export async function findUserByEmail(email) {
  return UserModel.findOne({ email }).select("+password");
}

/**
 * Finds a user by database identifier.
 * @param {string} id
 * @returns {Promise<import("mongoose").HydratedDocument<object>|null>}
 */
export async function findUserById(id) {
  return UserModel.findById(id);
}

/**
 * Finds a user and includes their persisted refresh token.
 * @param {string} id
 * @returns {Promise<import("mongoose").HydratedDocument<object>|null>}
 */
export async function findUserByIdWithRefreshToken(id) {
  return UserModel.findById(id).select("+refreshToken");
}

/**
 * Stores the user's current refresh token.
 * @param {string} id
 * @param {string} refreshToken
 * @returns {Promise<import("mongoose").HydratedDocument<object>|null>}
 */
export async function updateRefreshToken(id, refreshToken) {
  return UserModel.findByIdAndUpdate(
    id,
    { refreshToken },
    { new: true, runValidators: true },
  ).select("+refreshToken");
}

/**
 * Invalidates a user's persisted refresh token.
 * @param {string} id
 * @returns {Promise<import("mongoose").HydratedDocument<object>|null>}
 */
export async function clearRefreshToken(id) {
  return UserModel.findByIdAndUpdate(
    id,
    { refreshToken: null },
    { new: true },
  );
}
