/**
 * validationUtils.js
 * Input validation and sanitization utilities for blog posts and user registration.
 * Prevents XSS and enforces field constraints.
 */

/**
 * Sanitize input to prevent XSS.
 * Removes script tags and encodes special characters.
 * @param {string} value
 * @returns {string}
 */
export function sanitizeInput(value) {
  if (typeof value !== 'string') return '';
  // Remove script tags
  let sanitized = value.replace(/<script.*?>.*?<\/script>/gi, '');
  // Encode special characters
  sanitized = sanitized
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
  return sanitized;
}

/**
 * Validate blog post fields.
 * @param {Object} params
 * @param {string} params.title
 * @param {string} params.content
 * @param {number} params.maxTitleLength
 * @param {number} params.maxContentLength
 * @returns {Object} errors
 */
export function validateBlogPost({
  title,
  content,
  maxTitleLength = 100,
  maxContentLength = 2000,
}) {
  const errors = {};
  if (!title || !title.trim()) {
    errors.title = 'Title is required.';
  } else if (title.length > maxTitleLength) {
    errors.title = `Title must be at most ${maxTitleLength} characters.`;
  }
  if (!content || !content.trim()) {
    errors.content = 'Content is required.';
  } else if (content.length > maxContentLength) {
    errors.content = `Content must be at most ${maxContentLength} characters.`;
  }
  return errors;
}

/**
 * Validate user registration fields.
 * @param {Object} params
 * @param {string} params.username
 * @param {string} params.password
 * @param {string} params.avatar
 * @param {function} params.getUserByUsername
 * @returns {Object} errors
 */
export function validateRegistration({
  username,
  password,
  avatar,
  getUserByUsername,
}) {
  const errors = {};
  if (!username || !username.trim()) {
    errors.username = 'Username is required.';
  } else if (!/^[a-zA-Z0-9_]{3,32}$/.test(username)) {
    errors.username =
      'Username must be 3-32 characters, letters, numbers, or underscores.';
  } else if (getUserByUsername && getUserByUsername(username)) {
    errors.username = 'Username is already taken.';
  }
  if (!password || !password.trim()) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  } else if (password.length > 64) {
    errors.password = 'Password must be at most 64 characters.';
  }
  if (!avatar) {
    errors.avatar = 'Avatar selection is required.';
  }
  return errors;
}