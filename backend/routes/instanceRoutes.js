/**
 * instanceRoutes.js — Express Router for VM instance lifecycle management.
 *
 * All routes require JWT authentication via the requireAuth middleware.
 * Instances are scoped to the authenticated user.
 *
 * Endpoints:
 *   POST   /launch        — Provision a new VM
 *   GET    /              — List current user's non-terminated instances
 *   GET    /:id           — Get a single instance (owned by user)
 *   POST   /:id/stop      — Gracefully stop a running instance
 *   POST   /:id/start     — Start a stopped instance
 *   POST   /:id/terminate — Destroy an instance
 *   GET    /:id/key       — Download the private key (.pem)
 */

const express = require('express');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs-extra');

const store = require('../utils/instanceStore');
const { OS_MAP, INSTANCE_TYPES } = require('../utils/vagrantfileTemplate');
const {
  generateSSHKeyPair,
  generateVagrantfile,
  vagrantUp,
  vagrantHalt,
  vagrantDestroy,
  getInstanceIP,
} = require('../utils/shellManager');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// All instance routes require authentication
router.use(requireAuth);

// Base directory where per-instance Vagrant projects are stored
const INSTANCES_BASE = path.join(__dirname, '..', 'instances');

// ---------------------------------------------------------------------------
// Helper: generate an EC2-style instance ID
// ---------------------------------------------------------------------------
function createInstanceId() {
  return 'i-' + uuidv4().replace(/-/g, '').substring(0, 12);
}

// ---------------------------------------------------------------------------
// Helper: verify instance ownership
// ---------------------------------------------------------------------------
function getOwnedInstance(req, res) {
  const instance = store.getById(req.params.id);
  if (!instance) {
    res.status(404).json({ error: 'Instance not found.' });
    return null;
  }
  // Allow access if instance has no userId (legacy) or if userId matches
  if (instance.userId && instance.userId !== req.user.id) {
    res.status(403).json({ error: 'Access denied. You do not own this instance.' });
    return null;
  }
  return instance;
}

// ---------------------------------------------------------------------------
// POST /launch — Provision a new VM
// ---------------------------------------------------------------------------
router.post('/launch', async (req, res) => {
  try {
    const { name, os, cpu, ram } = req.body;

    // ----- Validation -----
    if (!name || !os || cpu === undefined || ram === undefined) {
      return res.status(400).json({
        error: 'Missing required fields. Provide: name, os, cpu, ram.',
      });
    }

    const osEntry = OS_MAP[os];
    if (!osEntry) {
      return res.status(400).json({
        error: `Unknown OS "${os}". Valid options: ${Object.keys(OS_MAP).join(', ')}`,
      });
    }

    const typeKey = `${cpu}-${ram}`;
    const instanceType = INSTANCE_TYPES[typeKey];
    if (!instanceType) {
      return res.status(400).json({
        error: `Unknown instance type "${typeKey}". Valid options: ${Object.keys(INSTANCE_TYPES).join(', ')}`,
      });
    }

    // ----- Setup -----
    const instanceId = createInstanceId();
    const instanceDir = path.join(INSTANCES_BASE, instanceId);
    await fs.ensureDir(instanceDir);

    // Generate SSH key-pair
    const { publicKey: publicKeyContent } = await generateSSHKeyPair(instanceDir);

    // Write Vagrantfile
    const hostname = name.replace(/[^a-zA-Z0-9-]/g, '-').toLowerCase();
    await generateVagrantfile(instanceDir, {
      boxName: osEntry.box,
      hostname,
      vmName: `ec2-${instanceId}`,
      ram: String(ram),
      cpus: Number(cpu),
      publicKeyContent: publicKeyContent.trim(),
    });

    // Create initial store record — scoped to the authenticated user
    const instance = store.create({
      id: instanceId,
      userId: req.user.id,
      name,
      os,
      osLabel: osEntry.label,
      instanceType: instanceType.name,
      vcpus: instanceType.vcpus,
      memory: instanceType.memory,
      state: 'pending',
      ipAddress: null,
      keyPairName: `${name}-key`,
      launchTime: new Date().toISOString(),
      instanceDir,
      errorMessage: null,
    });

    // Respond immediately — provisioning continues in the background
    res.status(202).json({ instance });

    // ----- Async provisioning (fire-and-forget) -----
    (async () => {
      try {
        await vagrantUp(instanceDir);

        // VM is running — resolve IP
        const ip = await getInstanceIP(instanceDir);
        store.update(instanceId, { state: 'running', ipAddress: ip });
        console.log(`[launch] Instance ${instanceId} is now RUNNING at ${ip}`);
      } catch (err) {
        console.error(`[launch] Provisioning failed for ${instanceId}:`, err.message);

        // Attempt cleanup
        try {
          await vagrantDestroy(instanceDir);
        } catch (_) {
          /* best-effort */
        }
        try {
          await fs.remove(instanceDir);
        } catch (_) {
          /* best-effort */
        }

        store.update(instanceId, {
          state: 'terminated',
          errorMessage: err.message,
        });
      }
    })();
  } catch (err) {
    console.error('[launch] Unexpected error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ---------------------------------------------------------------------------
// GET / — List current user's non-terminated instances
// ---------------------------------------------------------------------------
router.get('/', (req, res) => {
  try {
    const instances = store.getByUserId(req.user.id);
    res.json({ instances });
  } catch (err) {
    console.error('[list] Error:', err);
    res.status(500).json({ error: 'Failed to list instances.' });
  }
});

// ---------------------------------------------------------------------------
// GET /:id — Get single instance (owned by user)
// ---------------------------------------------------------------------------
router.get('/:id', (req, res) => {
  try {
    const instance = getOwnedInstance(req, res);
    if (!instance) return;
    res.json({ instance });
  } catch (err) {
    console.error('[get] Error:', err);
    res.status(500).json({ error: 'Failed to get instance.' });
  }
});

// ---------------------------------------------------------------------------
// POST /:id/stop — Gracefully stop a running instance
// ---------------------------------------------------------------------------
router.post('/:id/stop', (req, res) => {
  try {
    const instance = getOwnedInstance(req, res);
    if (!instance) return;

    if (instance.state !== 'running') {
      return res.status(400).json({
        error: `Cannot stop instance in "${instance.state}" state. Must be "running".`,
      });
    }

    // Transition to stopping
    store.update(instance.id, { state: 'stopping' });
    res.json({ instance: store.getById(instance.id) });

    // Async halt
    (async () => {
      try {
        await vagrantHalt(instance.instanceDir);
        store.update(instance.id, { state: 'stopped', ipAddress: null });
        console.log(`[stop] Instance ${instance.id} stopped.`);
      } catch (err) {
        console.error(`[stop] Failed to stop ${instance.id}:`, err.message);
        // Revert to running if halt failed
        store.update(instance.id, {
          state: 'running',
          errorMessage: `Stop failed: ${err.message}`,
        });
      }
    })();
  } catch (err) {
    console.error('[stop] Unexpected error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ---------------------------------------------------------------------------
// POST /:id/start — Start a stopped instance
// ---------------------------------------------------------------------------
router.post('/:id/start', (req, res) => {
  try {
    const instance = getOwnedInstance(req, res);
    if (!instance) return;

    if (instance.state !== 'stopped') {
      return res.status(400).json({
        error: `Cannot start instance in "${instance.state}" state. Must be "stopped".`,
      });
    }

    // Transition to pending
    store.update(instance.id, { state: 'pending', errorMessage: null });
    res.json({ instance: store.getById(instance.id) });

    // Async start
    (async () => {
      try {
        await vagrantUp(instance.instanceDir);
        const ip = await getInstanceIP(instance.instanceDir);
        store.update(instance.id, { state: 'running', ipAddress: ip });
        console.log(`[start] Instance ${instance.id} is now RUNNING at ${ip}`);
      } catch (err) {
        console.error(`[start] Failed to start ${instance.id}:`, err.message);
        store.update(instance.id, {
          state: 'stopped',
          errorMessage: `Start failed: ${err.message}`,
        });
      }
    })();
  } catch (err) {
    console.error('[start] Unexpected error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ---------------------------------------------------------------------------
// POST /:id/terminate — Destroy an instance
// ---------------------------------------------------------------------------
router.post('/:id/terminate', (req, res) => {
  try {
    const instance = getOwnedInstance(req, res);
    if (!instance) return;

    if (instance.state === 'terminated' || instance.state === 'shutting-down') {
      return res.status(400).json({
        error: `Instance is already "${instance.state}".`,
      });
    }

    // Transition to shutting-down
    store.update(instance.id, { state: 'shutting-down' });
    res.json({ instance: store.getById(instance.id) });

    // Async destroy
    (async () => {
      try {
        await vagrantDestroy(instance.instanceDir);
      } catch (err) {
        console.error(`[terminate] vagrant destroy failed for ${instance.id}:`, err.message);
        // Continue with cleanup regardless
      }

      try {
        await fs.remove(instance.instanceDir);
      } catch (err) {
        console.error(`[terminate] Failed to remove directory for ${instance.id}:`, err.message);
      }

      store.update(instance.id, {
        state: 'terminated',
        ipAddress: null,
      });
      console.log(`[terminate] Instance ${instance.id} terminated.`);
    })();
  } catch (err) {
    console.error('[terminate] Unexpected error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ---------------------------------------------------------------------------
// GET /:id/key — Download private key
// ---------------------------------------------------------------------------
router.get('/:id/key', async (req, res) => {
  try {
    const instance = getOwnedInstance(req, res);
    if (!instance) return;

    const keyPath = path.join(instance.instanceDir, 'key.pem');
    if (!(await fs.pathExists(keyPath))) {
      return res.status(404).json({ error: 'Key file not found. Instance may have been terminated.' });
    }

    const keyContent = await fs.readFile(keyPath, 'utf-8');

    res.setHeader('Content-Type', 'application/x-pem-file');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${instance.name}-key.pem"`
    );
    res.send(keyContent);
  } catch (err) {
    console.error('[key] Error:', err);
    res.status(500).json({ error: 'Failed to retrieve key.' });
  }
});

module.exports = router;
