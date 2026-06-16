// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom/vitest';
// Polyfills must load before msw/node (imported via ./mocks/server).
import './mocks/polyfills';
import { server } from './mocks/server';

// Start the MSW request-mocking server for the whole test run.
// `onUnhandledRequest: 'bypass'` keeps the many existing suites that mock
// service modules with jest.mock(...) unaffected — only requests that actually
// reach the network are intercepted, and unmatched ones pass through.
beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
