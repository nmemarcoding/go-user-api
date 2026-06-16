# Testing & Quality Tooling

The build tool is **Vite** (migrated off the deprecated Create React App). The
frontend has three complementary test layers plus an enforced coverage gate.

| Layer | Tool | Scope | Location |
|---|---|---|---|
| Unit / integration | Vitest + React Testing Library | components, hooks, stores, services, pages | `src/**/*.test.js` |
| API mocking | MSW (Mock Service Worker) v1 | intercepts the app's real axios client in Vitest | `src/mocks/` |
| End-to-end | Playwright | full user journeys in a real browser | `e2e/**/*.spec.js` |

Config lives in [`vite.config.js`](vite.config.js) (build + Vitest `test` block).

## Commands

```bash
npm run dev           # Vite dev server (http://localhost:3000)
npm run build         # Vite production build -> build/
npm test              # Vitest watch mode (local dev)
npm run test:ci       # Vitest run once
npm run test:coverage # Vitest run with v8 coverage + threshold gate
npm run test:e2e      # Playwright (auto-starts the dev server)
npm run test:e2e:ui   # Playwright interactive UI
```

> Tests use Vitest globals (`describe`/`it`/`expect`/`vi`) — no imports needed.
> Env vars are `import.meta.env.VITE_*` (e.g. `VITE_API_BASE_URL`).

First-time Playwright setup downloads the browser:

```bash
npx playwright install chromium
```

## Writing integration tests with MSW

MSW is started globally in [`src/setupTests.js`](src/setupTests.js) with
`onUnhandledRequest: 'bypass'`, so existing suites that `jest.mock(...)` a service
are unaffected. For a *real* integration test, let the service/page call through
and install handlers per test:

```js
import { API, rest } from '../mocks/handlers';
import { server } from '../mocks/server';

server.use(
  rest.get(`${API}/auth/me`, (req, res, ctx) =>
    res(ctx.json({ data: { id: 1, email: 'a@b.com' } }))
  )
);
```

`server.resetHandlers()` runs after every test, so handlers never leak.

> **Why MSW v1, not v2?** Create React App's Babel config for Jest is frozen and
> can't enable the `class-static-block` plugin that MSW v2's interceptors require.
> v1 is CJS and works with CRA out of the box; the REST mocking API covers every
> case here. Revisit if the app migrates off CRA (e.g. to Vite).

## Writing E2E tests with Playwright

Config: [`playwright.config.js`](playwright.config.js). Tests run against the CRA
dev server (auto-started). Mock the API deterministically with `page.route` so no
live backend is needed:

```js
await page.route('**/auth/login', (route) =>
  route.fulfill({ status: 200, contentType: 'application/json',
    body: JSON.stringify({ data: { token: 't', user: { id: 1 } } }) })
);
```

### Critical journeys covered ([e2e/journeys.spec.js](e2e/journeys.spec.js))

- Unauthenticated visit to a protected route → redirected to `/login`.
- Member logs in (mocked `/auth/login` + `/profile` + `/dashboard`) → lands on the dashboard.
- Register form validates a mismatched password confirmation (client-side, no network).
- Unknown route → 404 page.

> **Note:** E2E uses `page.route` to mock the API so it does not require a live
> backend. If the real Go backend is running on `:8080`, mutating journeys
> (e.g. real registration) can conflict with it — keep E2E mocks authoritative
> or stop the backend when running E2E. Admin flows are covered by the admin
> *integration* tests (Jest), not E2E.

## Coverage policy (ratchet → 100%)

The target is **100% coverage**, enforced in CI. Because the suite currently sits
at ~32%, [`package.json`](package.json) `jest.coverageThreshold` holds a **floor**
that can only ever be raised — it must never be lowered. As each test phase lands,
bump the global numbers up toward 100%, and add per-directory `100` thresholds for
fully-covered layers (stores, services, hooks, routes) so they can't regress.

Current floor: statements 30 / branches 24 / functions 27 / lines 31.
