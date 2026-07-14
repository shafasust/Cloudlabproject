import axios from 'axios';

/**
 * Axios instance pre-configured with the backend API base URL.
 * All API calls go through this instance for consistent configuration.
 */
const hostname = window.location.hostname;
const API = axios.create({ baseURL: `http://${hostname}:5000/api` });

/**
 * Axios interceptor — attach JWT token to all requests.
 */
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('ec2_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Axios interceptor — handle 401 responses (expired/invalid token).
 */
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear it and redirect to login
      localStorage.removeItem('ec2_token');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ---------------------------------------------------------------------------
// Auth API
// ---------------------------------------------------------------------------

/**
 * Register a new user.
 * @param {Object} payload - { username, email, password }
 */
export const registerUser = (payload) => API.post('/auth/register', payload);

/**
 * Log in with username and password.
 * @param {Object} payload - { username, password }
 */
export const loginUser = (payload) => API.post('/auth/login', payload);

/**
 * Get current user from stored token.
 * @param {string} token - JWT token
 */
export const getCurrentUser = (token) =>
  API.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } });

// ---------------------------------------------------------------------------
// Instance API
// ---------------------------------------------------------------------------

/**
 * Transform backend instance data to frontend schema
 */
const normalizeInstance = (inst) => ({
  instanceId: inst.id,
  name: inst.name,
  ami: inst.osLabel,
  os: inst.os,
  instanceType: inst.instanceType,
  vcpus: inst.vcpus,
  memory: inst.memory,
  state: inst.state,
  ipAddress: inst.ipAddress,
  keyPairName: inst.keyPairName,
  launchTime: inst.launchTime,
  createdAt: inst.launchTime,
  errorMessage: inst.errorMessage,
});

/**
 * Launch a new EC2-like instance.
 * @param {Object} payload - { name, os, cpu, ram }
 */
export const launchInstance = async (payload) => {
  const res = await API.post('/instances/launch', payload);
  if (res.data.instance) {
    res.data.instance = normalizeInstance(res.data.instance);
  }
  return res;
};

/**
 * Get all instances for the current user.
 * @returns {Promise} List of all instances
 */
export const getInstances = async () => {
  const res = await API.get('/instances');
  if (res.data.instances) {
    res.data.instances = res.data.instances.map(normalizeInstance);
  }
  return res;
};

/**
 * Get a single instance by ID.
 * @param {string} id - Instance ID
 */
export const getInstance = async (id) => {
  const res = await API.get(`/instances/${id}`);
  if (res.data.instance) {
    res.data.instance = normalizeInstance(res.data.instance);
  }
  return res;
};

/**
 * Stop a running instance.
 * @param {string} id - Instance ID
 */
export const stopInstance = (id) => API.post(`/instances/${id}/stop`);

/**
 * Start a stopped instance.
 * @param {string} id - Instance ID
 */
export const startInstance = (id) => API.post(`/instances/${id}/start`);

/**
 * Terminate an instance permanently.
 * @param {string} id - Instance ID
 */
export const terminateInstance = (id) => API.post(`/instances/${id}/terminate`);

/**
 * Get the download URL for an instance's SSH key pair.
 * @param {string} id - Instance ID
 * @returns {string} Direct download URL
 */
export const getKeyDownloadUrl = (id) => {
  const token = localStorage.getItem('ec2_token');
  return `http://${window.location.hostname}:5000/api/instances/${id}/key?token=${token}`;
};
