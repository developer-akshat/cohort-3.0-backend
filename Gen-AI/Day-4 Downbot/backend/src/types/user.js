/**
 * @typedef {object} User
 * @property {import("mongoose").Types.ObjectId} _id
 * @property {string} name
 * @property {string} email
 * @property {string} [password]
 * @property {string|null} [refreshToken]
 */

/**
 * @typedef {object} RegisterInput
 * @property {string} name
 * @property {string} email
 * @property {string} password
 */

/**
 * @typedef {object} LoginInput
 * @property {string} email
 * @property {string} password
 */

/**
 * @typedef {object} PublicUser
 * @property {string} id
 * @property {string} name
 * @property {string} email
 */

/**
 * @typedef {object} TokenPair
 * @property {string} accessToken
 * @property {string} refreshToken
 */

export {};
