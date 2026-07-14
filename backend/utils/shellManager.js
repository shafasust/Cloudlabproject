/**
shellManager.js — Real system-level helpers that shell out to ssh-keygen and vagrant.

This module runs the actual provisioning commands on the host machine so the
application can launch real Vagrant/VirtualBox instances instead of using a mock
simulation.
*/

const { exec, spawn } = require('child_process');
const path = require('path');
const fs = require('fs-extra');
const { generateVagrantfileContent } = require('./vagrantfileTemplate');

async function generateSSHKeyPair(instanceDir) {
  const keyPath = path.join(instanceDir, 'key');
  const pemPath = keyPath + '.pem';
  const pubPath = keyPath + '.pub';

  for (const f of [keyPath, pemPath, pubPath]) {
    await fs.remove(f);
  }

  await new Promise((resolve, reject) => {
    const cmd = `ssh-keygen -t rsa -b 2048 -f "${keyPath}" -N ""`;
    exec(cmd, { shell: true, cwd: instanceDir }, (err, stdout, stderr) => {
      if (err) {
        console.error('[shellManager] ssh-keygen failed:', stderr || err.message);
        return reject(new Error(`ssh-keygen failed: ${stderr || err.message}`));
      }
      resolve(stdout);
    });
  });

  if (await fs.pathExists(keyPath)) {
    await fs.rename(keyPath, pemPath);
  }

  const [privateKey, publicKey] = await Promise.all([
    fs.readFile(pemPath, 'utf-8'),
    fs.readFile(pubPath, 'utf-8'),
  ]);

  return { privateKey, publicKey };
}

async function getBridgeInterface() {
  return new Promise((resolve) => {
    exec('ip -o -4 route show to default 2>/dev/null | head -1', { shell: true }, (err, stdout) => {
      if (err) {
        return resolve(null);
      }

      const match = stdout.trim().match(/dev\s+(\S+)/);
      if (match && match[1]) {
        return resolve(match[1]);
      }

      resolve(null);
    });
  });
}

async function generateVagrantfile(instanceDir, config) {
  const bridgeInterface = config.bridgeInterface || (await getBridgeInterface());
  const content = generateVagrantfileContent({
    ...config,
    bridgeInterface,
  });

  const filePath = path.join(instanceDir, 'Vagrantfile');
  await fs.writeFile(filePath, content, 'utf-8');
  console.log(`[shellManager] Vagrantfile written to ${filePath}`);
}

function runVagrantCommand(args, instanceDir, label) {
  return new Promise((resolve, reject) => {
    console.log(`[shellManager] ${label} — cwd: ${instanceDir}`);

    const child = spawn('vagrant', args, {
      cwd: instanceDir,
      shell: false,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: process.env,
    });

    let stdoutBuf = '';
    let stderrBuf = '';

    child.stdout.on('data', (data) => {
      const text = data.toString();
      stdoutBuf += text;
      process.stdout.write(`[${label}] ${text}`);
    });

    child.stderr.on('data', (data) => {
      const text = data.toString();
      stderrBuf += text;
      process.stderr.write(`[${label}:err] ${text}`);
    });

    child.on('error', (err) => {
      reject(new Error(`${label} failed to start: ${err.message}`));
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve({ stdout: stdoutBuf, stderr: stderrBuf });
      } else {
        reject(
          new Error(
            `${label} exited with code ${code}.\nstderr: ${stderrBuf}\nstdout: ${stdoutBuf}`
          )
        );
      }
    });
  });
}

function vagrantUp(instanceDir) {
  return runVagrantCommand(['up', '--provision', '--provider', 'virtualbox', '--no-color'], instanceDir, 'vagrant up');
}

function vagrantHalt(instanceDir) {
  return runVagrantCommand(['halt'], instanceDir, 'vagrant halt');
}

function vagrantDestroy(instanceDir) {
  return runVagrantCommand(['destroy', '-f'], instanceDir, 'vagrant destroy');
}

function vagrantStatus(instanceDir) {
  return new Promise((resolve, reject) => {
    exec('vagrant status --machine-readable', { cwd: instanceDir, shell: true }, (err, stdout, stderr) => {
      if (err) {
        console.error('[shellManager] vagrant status failed:', stderr);
        return resolve('terminated');
      }

      const lines = stdout.split('\n');
      let vagrantState = 'not_created';

      for (const line of lines) {
        const fields = line.split(',');
        if (fields.length >= 4 && fields[2] === 'state') {
          vagrantState = fields[3].trim();
          break;
        }
      }

      const stateMap = {
        running: 'running',
        poweroff: 'stopped',
        saved: 'stopped',
        aborted: 'stopped',
        not_created: 'terminated',
        not_running: 'stopped',
      };

      const mapped = stateMap[vagrantState] || 'stopped';
      console.log(`[shellManager] vagrant state: ${vagrantState} → ${mapped}`);
      resolve(mapped);
    });
  });
}

function getInstanceIP(instanceDir) {
  return new Promise((resolve) => {
    exec(
      "vagrant ssh -c \"hostname -I\" --no-tty",
      { cwd: instanceDir, shell: true, timeout: 15000 },
      (err, stdout, stderr) => {
        if (err) {
          console.error('[shellManager] Failed to get instance IP:', stderr);
          return resolve(null);
        }

        // hostname -I returns space-separated IPs; take the first non-10.0.2.x one
        // (10.0.2.15 is the default VirtualBox NAT adapter)
        const ips = stdout.trim().split(/\s+/).filter(Boolean);
        const bridgeIp = ips.find((ip) => !ip.startsWith('10.0.2.')) || ips[0] || null;
        console.log(`[shellManager] Instance IPs: [${ips.join(', ')}] → selected: ${bridgeIp}`);
        resolve(bridgeIp);
      }
    );
  });
}

module.exports = {
  generateSSHKeyPair,
  generateVagrantfile,
  vagrantUp,
  vagrantHalt,
  vagrantDestroy,
  vagrantStatus,
  getInstanceIP,
};
