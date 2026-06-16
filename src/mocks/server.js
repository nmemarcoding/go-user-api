import { setupServer } from 'msw/node';
import { handlers } from './handlers';

// MSW request-mocking server used in Jest (Node) tests. Lifecycle is wired in
// src/setupTests.js. Tests add per-case handlers with `server.use(...)`.
export const server = setupServer(...handlers);
