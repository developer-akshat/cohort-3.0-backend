/**
 * Sends a successful response using the shared API envelope.
 * @param {import("express").Response} res
 * @param {number} statusCode
 * @param {string} message
 * @param {*} data
 * @returns {import("express").Response}
 */
export function sendSuccess(res, statusCode, message, data) {
  return res.status(statusCode).json({ success: true, message, data });
}
