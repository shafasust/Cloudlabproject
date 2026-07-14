# NovaCloud — Virtual Machine Manager

## What is NovaCloud?

NovaCloud is a self-hosted web application that lets you provision, control, and interact with virtual machines through an intuitive browser-based dashboard. Built as a cloud computing laboratory tool, it wraps around VirtualBox and Vagrant to deliver an on-demand VM experience similar to commercial cloud platforms — but running entirely on your own hardware.

Users can register accounts, spin up isolated virtual machines with customizable resources, manage their lifecycle (start, stop, terminate), and even open an interactive SSH terminal session directly in the browser — all without leaving the web interface.

## Core Capabilities

- **On-demand VM provisioning** — Select an operating system, choose a resource profile, and launch a fully functional virtual machine in minutes.
- **Browser-based SSH terminal** — Access a running VM's shell directly through the dashboard. Powered by `xterm.js` and WebSocket-based I/O piping via `ssh2`.
- **User isolation with JWT auth** — Every user operates in their own sandboxed environment. Registration, login, and session management are handled via JSON Web Tokens.
- **Full instance lifecycle control** — Start, stop, and terminate VMs from the UI. Instance states are polled and updated in real time.
- **Automatic SSH key generation** — Each new VM gets a unique RSA-2048 key pair. The public key is injected into the guest; the private key is downloadable as a `.pem` file.
- **Configurable compute resources** — Assign 1–4 vCPUs and 1–4 GiB RAM per instance at launch time.

## Screenshots

### Dashboard
The central hub for managing your virtual machines. When you first log in, you are greeted with an empty state prompting you to launch your first instance.
![Dashboard Empty State](./screenshots/1-dashboard-empty.png)

### Instance Types
Reference the available hardware configurations for your VMs before launching. This lists the available vCPUs, Memory, and Network Performance for each tier.
![Instance Types](./screenshots/2-instance-types.png)

### Provisioning
After completing the launch wizard, you'll see your new instance in a `Pending` state as Vagrant provisions the VirtualBox backend.
![Instance Launching](./screenshots/3-launch-pending.png)

### Instance Details
Once the instance is `Running`, you can click on it to open the details pane. This reveals the public IPv4 address, network settings, launch time, and the SSH connection command.
![Instance Details](./screenshots/4-instance-running.png)

### Browser SSH Terminal
You can connect directly to your running virtual machine through the browser. The platform provides the exact SSH command and a built-in terminal for seamless access.
![SSH Connect Modal](./screenshots/5-connect-modal.png)

### Web Terminal Connection
Upon clicking "Open Terminal", a WebSocket connection is established to the backend, which connects to the VM via SSH. You are immediately dropped into the VM's shell within the browser.
![Terminal Connection](./screenshots/6-terminal-connect.png)

### Interactive Shell
The browser terminal supports full interactive commands, package management (like `apt`), and text editors (like `nano`), making it fully capable of executing standard Linux operations without needing an external terminal emulator.
![Terminal Update](./screenshots/7-terminal-update.png)

### Instance Lifecycle Management
Right-click or use the Actions menu to manage the state of your instances. You can Start, Stop, or Terminate them on demand.
![Instance Actions](./screenshots/8-instance-actions.png)

### Safe Deletion
When you choose to terminate an instance, a confirmation modal ensures you don't accidentally delete your work.
![Terminate Modal](./screenshots/9-terminate-modal.png)

### Real-Time State Updates
After terminating an instance, the state updates in real-time to "Shutting down" and then "Terminated" before the instance is completely removed.
![Terminate Success](./screenshots/10-terminate-success.png)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19 (Vite), Tailwind CSS, React Router v7, xterm.js, Socket.IO Client |
| **Backend** | Node.js, Express, Socket.IO, ssh2, child_process |
| **Virtualization** | Oracle VirtualBox, HashiCorp Vagrant |
| **Data store** | File-based JSON persistence (users + instance metadata) |
| **Auth** | bcryptjs (password hashing), jsonwebtoken (JWT) |

## System Requirements

- A **Linux** host (developed and tested on Ubuntu/Debian)
- **Node.js** v16 or newer
- **Vagrant** (latest stable)
- **VirtualBox** (latest stable)

## Getting Started

**1. Grab the source code**

```bash
git clone <repository-url>
cd novacloud
```

**2. Set up the backend**

```bash
cd backend
npm install
npm start
```

The API server binds to `http://0.0.0.0:5000` and accepts connections from any host on the network.

**3. Set up the frontend**

```bash
cd frontend
npm install
npm run dev
```

The development server starts at `http://localhost:5173` and is network-accessible by default.

**4. Open the dashboard**

Point your browser to `http://localhost:5173`. Other machines on the same LAN can reach the dashboard at `http://<your-ip>:5173`.

Register a new account on your first visit, then log in to access the VM management console.

## How It Works

**Vagrant orchestration** — When a user launches a VM, the backend dynamically generates a `Vagrantfile` with the selected OS box, CPU count, and RAM allocation. Vagrant commands (`up`, `halt`, `destroy`) are executed asynchronously via `child_process`.

**SSH bridging** — The backend runs a WebSocket server alongside the REST API. When a user opens a terminal session, the server authenticates the JWT, looks up the VM's SSH credentials and port, and establishes an SSH connection using `ssh2`. Input and output streams are then piped between the browser's terminal emulator and the remote shell.

**Session security** — Passwords are hashed with bcrypt before storage. All protected API routes require a valid JWT in the `Authorization` header. The frontend persists the token in `localStorage` and attaches it to every request via an Axios interceptor.

## Repository Layout

```
backend/
├── instances/       # Runtime directory for Vagrant environments and SSH keys
├── middleware/       # Express middleware (JWT auth guard)
├── routes/           # REST API route handlers (auth, instances)
├── utils/            # Vagrant shell manager, SSH key generator, data store
└── server.js         # Application entry point (Express + Socket.IO)

frontend/
└── src/
    ├── components/   # React UI components (dashboard, forms, terminal, pages)
    ├── context/      # React context providers (auth, flash messages)
    └── services/     # Axios API client configuration
```

## License

Released under the MIT License.
