/**
 * server.js — Express + Socket.IO entry point for the Mini-EC2 Cloud Provisioning Platform.
 *
 * Responsibilities:
 *   - Configure Express with CORS and JSON body parsing.
 *   - Mount authentication and instance management API routes.
 *   - Set up a Socket.IO WebSocket server for browser-based SSH terminals.
 *   - Start the HTTP server on a configurable port.
 */

const express = require('express');
const http = require('http');
const cors = require('cors');
const { exec } = require('child_process');
const { Server: SocketIOServer } = require('socket.io');
const { Client: SSHClient } = require('ssh2');
const path = require('path');
const fs = require('fs-extra');

const authRoutes = require('./routes/authRoutes');
const instanceRoutes = require('./routes/instanceRoutes');
const store = require('./utils/instanceStore');
const { verifyToken } = require('./middleware/auth');

const app = express();

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------

// Allow cross-origin requests from the Vite dev-server (frontend)
app.use(
  cors({
    origin: true, // Allow any origin for local network access
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

// Authentication routes (register, login, me)
app.use('/api/auth', authRoutes);

// Mount all instance-related endpoints under /api/instances
app.use('/api/instances', instanceRoutes);

// Simple health-check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ---------------------------------------------------------------------------
// HTTP + Socket.IO Server
// ---------------------------------------------------------------------------

const PORT = process.env.PORT || 5000;
const httpServer = http.createServer(app);

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
});

// ---------------------------------------------------------------------------
// Helper: detect Vagrant SSH port for an instance
// ---------------------------------------------------------------------------
function getVagrantSSHPort(instanceDir) {
  return new Promise((resolve) => {
    exec(
      'vagrant ssh-config 2>/dev/null | grep "Port " | head -1',
      { cwd: instanceDir, shell: true, timeout: 10000 },
      (err, stdout) => {
        if (err) {
          console.log('[ssh-port] Could not detect SSH port, defaulting to 2222');
          return resolve(2222);
        }
        const match = stdout.trim().match(/Port\s+(\d+)/);
        const port = match ? parseInt(match[1], 10) : 2222;
        console.log(`[ssh-port] Detected SSH port: ${port}`);
        resolve(port);
      }
    );
  });
}

// ---------------------------------------------------------------------------
// WebSocket SSH Bridge
// ---------------------------------------------------------------------------

io.on('connection', (socket) => {
  console.log(`[socket.io] Client connected: ${socket.id}`);

  let sshConn = null; // Track SSH connection for cleanup

  socket.on('join-instance', async (instanceId) => {
    console.log(`[socket.io] join-instance request for ${instanceId}`);

    try {
      // Verify auth token from handshake
      const token = socket.handshake.auth?.token;
      if (token) {
        const decoded = verifyToken(token);
        if (!decoded) {
          socket.emit('ssh-data', '\r\n\x1b[31mError: Invalid authentication token.\x1b[0m\r\n');
          return;
        }
      }

      // 1. Look up instance metadata
      const instance = store.getById(instanceId);
      if (!instance) {
        socket.emit('ssh-data', `\r\n\x1b[31mError: Instance ${instanceId} not found.\x1b[0m\r\n`);
        return;
      }

      if (instance.state !== 'running') {
        socket.emit('ssh-data', `\r\n\x1b[31mError: Instance is not running (state: ${instance.state}).\x1b[0m\r\n`);
        return;
      }

      // 2. Read the private key
      const keyPath = path.join(instance.instanceDir, 'key.pem');
      if (!(await fs.pathExists(keyPath))) {
        socket.emit('ssh-data', '\r\n\x1b[31mError: Private key not found. Instance may have been terminated.\x1b[0m\r\n');
        return;
      }

      const privateKey = await fs.readFile(keyPath, 'utf-8');

      // 3. Detect the SSH port dynamically
      const sshPort = await getVagrantSSHPort(instance.instanceDir);

      socket.emit('ssh-data', `\r\nConnecting to instance via localhost:${sshPort}...\r\n`);

      // 4. Create SSH connection
      const conn = new SSHClient();
      sshConn = conn;

      conn.on('ready', () => {
        console.log(`[ssh2] SSH connection ready for ${instanceId} via port ${sshPort}`);
        socket.emit('ssh-data', '\r\n\x1b[32mSSH connection established.\x1b[0m\r\n\r\n');

        conn.shell({ term: 'xterm-256color', cols: 120, rows: 30 }, (err, stream) => {
          if (err) {
            socket.emit('ssh-data', `\r\n\x1b[31mFailed to open shell: ${err.message}\x1b[0m\r\n`);
            conn.end();
            return;
          }

          // SSH stream → browser
          stream.on('data', (data) => {
            socket.emit('ssh-data', data.toString('utf-8'));
          });

          stream.stderr.on('data', (data) => {
            socket.emit('ssh-data', data.toString('utf-8'));
          });

          stream.on('close', () => {
            console.log(`[ssh2] Shell stream closed for ${instanceId}`);
            socket.emit('ssh-data', '\r\n\x1b[33mSSH session ended.\x1b[0m\r\n');
            conn.end();
          });

          // Browser → SSH stream
          socket.on('ssh-input', (data) => {
            stream.write(data);
          });

          // Handle terminal resize from client
          socket.on('ssh-resize', ({ cols, rows }) => {
            stream.setWindow(rows, cols, 0, 0);
          });
        });
      });

      conn.on('error', (err) => {
        console.error(`[ssh2] Connection error for ${instanceId}:`, err.message);
        socket.emit('ssh-data', `\r\n\x1b[31mSSH connection error: ${err.message}\x1b[0m\r\n`);
      });

      conn.on('close', () => {
        console.log(`[ssh2] Connection closed for ${instanceId}`);
        sshConn = null;
      });

      // 5. Connect via SSH through localhost NAT forwarding
      conn.connect({
        host: '127.0.0.1',
        port: sshPort,
        username: 'vagrant',
        privateKey,
        readyTimeout: 10000,
        keepaliveInterval: 5000,
      });
    } catch (err) {
      console.error(`[socket.io] Error setting up SSH for ${instanceId}:`, err);
      socket.emit('ssh-data', `\r\n\x1b[31mServer error: ${err.message}\x1b[0m\r\n`);
    }
  });

  socket.on('disconnect', () => {
    console.log(`[socket.io] Client disconnected: ${socket.id}`);
    if (sshConn) {
      sshConn.end();
      sshConn = null;
    }
  });
});

// ---------------------------------------------------------------------------
// Start Server
// ---------------------------------------------------------------------------

// Listen on all network interfaces (0.0.0.0) so mobile devices can access it
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`✅  Mini-EC2 backend server listening on http://0.0.0.0:${PORT}`);
  console.log(`    API base path: /api/instances`);
  console.log(`    Auth base path: /api/auth`);
  console.log(`    WebSocket (SSH terminal): ws://0.0.0.0:${PORT}`);
  console.log(`    Accessible from local network on all interfaces`);
});

module.exports = app; // export for testing
