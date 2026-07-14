/**
 * instanceStore.js — JSON-file-backed metadata store for VM instances.
 *
 * Persists instance records to `instances.json` in the backend root.
 * All mutations are written to disk synchronously (via awaited fs calls)
 * so that data survives process restarts.
 */

const fs = require('fs-extra');
const path = require('path');

class InstanceStore {
  /**
   * @param {string} storePath  Absolute path to the JSON file used for persistence.
   */
  constructor(storePath) {
    this.storePath = storePath;
    /** @type {Object[]} In-memory array of instance records */
    this.instances = [];
    this._load();
  }

  // -----------------------------------------------------------------------
  // Public API
  // -----------------------------------------------------------------------

  /**
   * Return all instances that are NOT in "terminated" state.
   * @returns {Object[]}
   */
  getAll() {
    return this.instances.filter((inst) => inst.state !== 'terminated');
  }

  /**
   * Return all non-terminated instances belonging to a specific user.
   * @param {string} userId
   * @returns {Object[]}
   */
  getByUserId(userId) {
    return this.instances.filter(
      (inst) => inst.state !== 'terminated' && inst.userId === userId
    );
  }

  /**
   * Find a single instance by its ID.
   * @param   {string}       id
   * @returns {Object|undefined}
   */
  getById(id) {
    return this.instances.find((inst) => inst.id === id);
  }

  /**
   * Add a new instance record.
   * @param   {Object} data  Full instance object (must include `id`).
   * @returns {Object}       The created instance.
   */
  create(data) {
    this.instances.push(data);
    this._save();
    return data;
  }

  /**
   * Merge a partial update into an existing instance.
   * @param   {string}            id    Instance ID.
   * @param   {Object}            data  Key/value pairs to merge.
   * @returns {Object|undefined}        The updated instance, or undefined if not found.
   */
  update(id, data) {
    const instance = this.getById(id);
    if (!instance) return undefined;

    Object.assign(instance, data);
    this._save();
    return instance;
  }

  /**
   * Mark an instance as terminated (soft-delete).
   * @param   {string}            id
   * @returns {Object|undefined}  The updated instance, or undefined if not found.
   */
  remove(id) {
    return this.update(id, { state: 'terminated', ipAddress: null });
  }

  // -----------------------------------------------------------------------
  // Persistence helpers (private)
  // -----------------------------------------------------------------------

  /** Write current in-memory state to disk. */
  _save() {
    try {
      fs.writeFileSync(this.storePath, JSON.stringify(this.instances, null, 2), 'utf-8');
    } catch (err) {
      console.error(`[InstanceStore] Failed to save store to ${this.storePath}:`, err.message);
    }
  }

  /** Load state from disk (called once in the constructor). */
  _load() {
    try {
      if (fs.existsSync(this.storePath)) {
        const raw = fs.readFileSync(this.storePath, 'utf-8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.instances = parsed;
          console.log(
            `[InstanceStore] Loaded ${this.instances.length} instance(s) from ${this.storePath}`
          );
        }
      }
    } catch (err) {
      console.warn(
        `[InstanceStore] Could not load store from ${this.storePath}: ${err.message}. Starting fresh.`
      );
      this.instances = [];
    }
  }
}

// ---------------------------------------------------------------------------
// Singleton — one store for the entire process, backed by <backend>/instances.json
// ---------------------------------------------------------------------------

const STORE_PATH = path.join(__dirname, '..', 'instances.json');
const store = new InstanceStore(STORE_PATH);

module.exports = store;
