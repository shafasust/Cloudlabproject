/**
 * userStore.js — JSON-file-backed user store for authentication.
 *
 * Stores user records in `users.json` in the backend root.
 * Passwords are hashed with bcryptjs before storage.
 */

const fs = require('fs-extra');
const path = require('path');
const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10;

class UserStore {
  constructor(storePath) {
    this.storePath = storePath;
    this.users = [];
    this._load();
  }

  /**
   * Create a new user with hashed password.
   * @param {Object} data - { username, email, password }
   * @returns {Object} Created user (without passwordHash)
   */
  async create({ username, email, password }) {
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = {
      id: 'u-' + Date.now().toString(36) + Math.random().toString(36).substr(2, 6),
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    this.users.push(user);
    this._save();
    return this._sanitize(user);
  }

  /**
   * Find user by username.
   * @param {string} username
   * @returns {Object|undefined} Raw user object (includes passwordHash)
   */
  findByUsername(username) {
    return this.users.find((u) => u.username === username.toLowerCase());
  }

  /**
   * Find user by ID.
   * @param {string} id
   * @returns {Object|undefined} Raw user object
   */
  findById(id) {
    return this.users.find((u) => u.id === id);
  }

  /**
   * Verify password against stored hash.
   * @param {string} password - Plain text password
   * @param {string} hash - Stored bcrypt hash
   * @returns {boolean}
   */
  async verifyPassword(password, hash) {
    return bcrypt.compare(password, hash);
  }

  /**
   * Return user without sensitive fields.
   */
  _sanitize(user) {
    const { passwordHash, ...safe } = user;
    return safe;
  }

  /**
   * Get sanitized user by ID.
   */
  getSafeById(id) {
    const user = this.findById(id);
    return user ? this._sanitize(user) : undefined;
  }

  _save() {
    try {
      fs.writeFileSync(this.storePath, JSON.stringify(this.users, null, 2), 'utf-8');
    } catch (err) {
      console.error(`[UserStore] Failed to save: ${err.message}`);
    }
  }

  _load() {
    try {
      if (fs.existsSync(this.storePath)) {
        const raw = fs.readFileSync(this.storePath, 'utf-8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.users = parsed;
          console.log(`[UserStore] Loaded ${this.users.length} user(s)`);
        }
      }
    } catch (err) {
      console.warn(`[UserStore] Could not load: ${err.message}. Starting fresh.`);
      this.users = [];
    }
  }
}

const STORE_PATH = path.join(__dirname, '..', 'users.json');
const userStore = new UserStore(STORE_PATH);

module.exports = userStore;
