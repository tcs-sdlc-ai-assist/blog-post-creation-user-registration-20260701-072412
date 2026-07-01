/**
 * localStorageUtils.js
 * Utility functions for CRUD operations on users and blog posts in localStorage.
 * All data is stored under 'users' and 'blogPosts' keys as JSON arrays.
 */

// --- User Utilities ---

/**
 * Get all users from localStorage.
 * @returns {Array} users
 */
export function getUsers() {
  try {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to parse users from localStorage:', err);
    return [];
  }
}

/**
 * Get a user by username.
 * @param {string} username
 * @returns {Object|null} user or null
 */
export function getUserByUsername(username) {
  const users = getUsers();
  return users.find((u) => u.username === username) || null;
}

/**
 * Add a new user to localStorage.
 * @param {Object} user
 */
export function addUser(user) {
  const users = getUsers();
  users.push(user);
  localStorage.setItem('users', JSON.stringify(users));
}

/**
 * Update a user in localStorage.
 * @param {string} username
 * @param {Object} updates
 */
export function updateUser(username, updates) {
  const users = getUsers();
  const idx = users.findIndex((u) => u.username === username);
  if (idx !== -1) {
    users[idx] = { ...users[idx], ...updates };
    localStorage.setItem('users', JSON.stringify(users));
  }
}

// --- Blog Post Utilities ---

/**
 * Get all blog posts from localStorage.
 * @returns {Array} blogPosts
 */
export function getBlogPosts() {
  try {
    const posts = localStorage.getItem('blogPosts');
    return posts ? JSON.parse(posts) : [];
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to parse blogPosts from localStorage:', err);
    return [];
  }
}

/**
 * Add a new blog post to localStorage.
 * @param {Object} post
 */
export function addBlogPost(post) {
  const posts = getBlogPosts();
  posts.push(post);
  localStorage.setItem('blogPosts', JSON.stringify(posts));
}

/**
 * Update a blog post in localStorage.
 * @param {string} postId
 * @param {Object} updates
 */
export function updateBlogPost(postId, updates) {
  const posts = getBlogPosts();
  const idx = posts.findIndex((p) => p.id === postId);
  if (idx !== -1) {
    posts[idx] = { ...posts[idx], ...updates };
    localStorage.setItem('blogPosts', JSON.stringify(posts));
  }
}

/**
 * Delete a blog post from localStorage.
 * @param {string} postId
 */
export function deleteBlogPost(postId) {
  const posts = getBlogPosts();
  const filtered = posts.filter((p) => p.id !== postId);
  localStorage.setItem('blogPosts', JSON.stringify(filtered));
}