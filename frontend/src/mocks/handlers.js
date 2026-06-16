import { rest } from 'msw';
import getEnv from '../config/env';

// Base URL the app's axios client targets (defaults to http://localhost:8080).
// Build handler paths as `${API}/your/endpoint` so they match real requests.
export const API = getEnv().apiBaseUrl;

// Re-export `rest` so test files import the request builder from one place.
export { rest };

// Global default handlers are intentionally empty: each test file installs the
// handlers it needs with `server.use(...)`, which keeps mocks colocated with the
// behavior under test. Add genuinely app-wide handlers here as the suite grows.
export const handlers = [];
