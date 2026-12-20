/**
 * @typedef {object} ApiFieldError
 * @property {string} field
 * @property {string} message
 */

/**
 * @typedef {object} ApiSuccess
 * @property {true} success
 * @property {string} message
 * @property {*} data
 */

/**
 * @typedef {object} ApiError
 * @property {false} success
 * @property {string} message
 * @property {ApiFieldError[]} errors
 * @property {string} [stack]
 */

export {};
